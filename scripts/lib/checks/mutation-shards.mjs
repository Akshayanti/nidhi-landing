// Splits a mutation scope into shards that run side by side on CI (#846).
//
// Stryker mutates a node only when it lies wholly inside one of the line
// ranges it is given (locationIncluded in its instrumenter), so a range that
// cut through a function would leave that function's body mutant, and every
// other mutant crossing the cut, in no shard at all. Shards are therefore cut
// only between top-level statements: every mutant is a node inside exactly one
// top-level statement, so each lands in exactly one shard. Two statements that
// share a line are never separated, as both ranges would then hold that line.
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';

const parsed = (file, source) => parse(source, {
  sourceType: 'module',
  plugins: ['typescript', ...(/\.[jt]sx$/.test(file) ? ['jsx'] : [])],
});

/** The top-level statements of a file, as [first line, last line] pairs, in order. */
export function topLevelSpans(file, source = readFileSync(file, 'utf8')) {
  return parsed(file, source).program.body.map((node) => [node.loc.start.line, node.loc.end.line]);
}

/** Statements as runs of lines: two that share a line are one run, with the nodes it holds. */
function runsOf(nodes) {
  const runs = [];
  for (const node of nodes) {
    const [start, end] = [node.loc.start.line, node.loc.end.line];
    const last = runs[runs.length - 1];
    if (last && start <= last.end) {
      last.end = Math.max(last.end, end);
      last.nodes.push(node);
    } else runs.push({ start, end, nodes: [node] });
  }
  return runs;
}

/** Names each run by its first line's text, numbered (`#2`, `#3`) when the text repeats. */
function keyed(runs, lines) {
  const seen = new Map();
  return runs.map((run) => {
    const head = (lines[run.start - 1] ?? '').trim();
    const n = (seen.get(head) ?? 0) + 1;
    seen.set(head, n);
    return { ...run, key: n === 1 ? head : `${head}#${n}` };
  });
}

/** The function a run declares, when it is one statement that declares one: plain or exported. */
function declaredFunction(run) {
  if (run.nodes.length !== 1) return null;
  let node = run.nodes[0];
  if (node.type === 'ExportNamedDeclaration' || node.type === 'ExportDefaultDeclaration') node = node.declaration;
  return node?.type === 'FunctionDeclaration' && node.body?.type === 'BlockStatement' ? node : null;
}

/**
 * The runs of statements a function's body can be cut into, or none when it
 * cannot be cut: fewer than two runs, or a brace of the body on a line a
 * statement is on (`function f() { a();` or `b(); }`). Shards are whole
 * lines. With each brace on a line of its own no set of body lines, however
 * shards join them, holds the body's block, so that block (the mutant that
 * empties the function) is in the function's own unit only. With a brace on
 * a statement's line, a shard holding the first and last statements would
 * hold the block too, and the mutant would be in two shards (council, Codex
 * and DeepSeek, Dec 2 2026).
 */
function bodyRuns(fn, lines) {
  if (!fn) return [];
  const inner = keyed(runsOf(fn.body.body), lines);
  if (inner.length < 2) return [];
  const apart = fn.body.loc.start.line < inner[0].start && fn.body.loc.end.line > inner[inner.length - 1].end;
  return apart ? inner : [];
}

/**
 * The units a scope can be cut into: runs of top-level statements, never split
 * where one statement ends on the line the next begins. Each has a `key`, its
 * name in a weights file: its first line's text, numbered (`#2`, `#3`) when
 * the file repeats that line, so a weight follows its statement when lines
 * above it are added or taken away.
 *
 * A function too dear for one shard is cut inside (#907). `weights` (a
 * scope's entry in stryker.shard-weights.json) says which: a statement whose
 * weight is an object, not a number, when it is still one function
 * declaration with two or more statements in its body and each brace of
 * that body on a line of its own (`bodyRuns`). It becomes:
 *
 * - one unit per run of statements in its body, with `within` (the
 *   function's key), keyed like a top-level statement but within the body;
 * - the function's own unit, with `holes`: the lines of those runs. It holds
 *   what is in the function and in none of them: the body's own block (the
 *   mutant that empties the function) and anything in its signature.
 *
 * A mutant is a node wholly inside its statement. Inside a function it is
 * wholly inside one statement of the body, or it is not: so each still lands
 * in exactly one unit.
 */
export function units(files, read = (file) => readFileSync(file, 'utf8'), weights = null) {
  const out = [];
  for (const file of files) {
    const source = read(file);
    const lines = source.split('\n');
    for (const run of keyed(runsOf(parsed(file, source).program.body), lines)) {
      const unit = { file, start: run.start, end: run.end, key: run.key };
      const fn = weights && typeof weights[file]?.[run.key] === 'object' && weights[file][run.key] !== null ? declaredFunction(run) : null;
      const inner = bodyRuns(fn, lines);
      if (inner.length < 2) {
        out.push(unit);
        continue;
      }
      out.push({ ...unit, holes: inner.map((r) => [r.start, r.end]) });
      for (const r of inner) out.push({ file, start: r.start, end: r.end, key: r.key, within: run.key });
    }
  }
  return out;
}

/** The functions of `files` that could be cut inside, as their units' keys per file: for the script that measures weights. */
export function cuttable(files, read = (file) => readFileSync(file, 'utf8')) {
  const out = {};
  for (const file of files) {
    const source = read(file);
    const lines = source.split('\n');
    for (const run of keyed(runsOf(parsed(file, source).program.body), lines)) {
      if (bodyRuns(declaredFunction(run), lines).length >= 2) (out[file] ??= []).push(run.key);
    }
  }
  return out;
}

/**
 * The units of shard `index` (1-based) of `count`.
 *
 * Without `weights` they are dealt round-robin. What a mutant costs depends on
 * the tests that reach it, not on its lines (a component with no tests yet
 * costs nothing, a simulation's maths a great deal), so every file is spread
 * across all the shards rather than cut into blocks.
 *
 * With `weights` (a scope's entry in stryker.shard-weights.json: seconds per
 * unit key, per file, measured from a full run) they are dealt by cost: the
 * dearest first, each to the shard with the least so far, ties to the earlier
 * unit and the lower shard, so the same input always gives the same shards. A
 * unit with no weight (a statement added since) is costed by its lines, at the
 * scope's measured cost per line.
 */
export function shardUnits(all, count, index, weights = null) {
  if (!(Number.isInteger(count) && count >= 1 && Number.isInteger(index) && index >= 1 && index <= count)) {
    throw new Error(`a shard is 1 to ${count} of ${count}, not ${index}`);
  }
  if (!weights) return all.filter((_, i) => i % count === index - 1);
  const cost = unitCosts(all, weights);
  const order = all.map((_, i) => i).sort((a, b) => cost[b] - cost[a] || a - b);
  const load = new Array(count).fill(0);
  const shardOf = new Array(all.length);
  for (const i of order) {
    let lightest = 0;
    for (let s = 1; s < count; s++) if (load[s] < load[lightest]) lightest = s;
    shardOf[i] = lightest;
    load[lightest] += cost[i];
  }
  return all.filter((_, i) => shardOf[i] === index - 1);
}

/** A unit's weight in a scope's weights: a number, or undefined. A cut function's own weight is under `''`. */
function weightOf(weights, u) {
  const entry = weights[u.file]?.[u.within ?? u.key];
  const w = u.within ? (typeof entry === 'object' ? entry?.[u.key] : undefined) : u.holes ? entry?.[''] : entry;
  return typeof w === 'number' ? w : undefined;
}

/** Each unit's cost under `weights`: its measured seconds, or its lines at the measured cost per line. */
export function unitCosts(all, weights) {
  // A cut function's own unit holds its signature and braces, not its body's lines.
  const lines = (u) => (u.holes ? 1 : u.end - u.start + 1);
  const known = all.filter((u) => weightOf(weights, u) !== undefined);
  const knownLines = known.reduce((sum, u) => sum + lines(u), 0);
  const knownCost = known.reduce((sum, u) => sum + weightOf(weights, u), 0);
  const perLine = knownLines > 0 && knownCost > 0 ? knownCost / knownLines : 1;
  return all.map((u) => weightOf(weights, u) ?? lines(u) * perLine);
}

const wholly = (m, start, end) => m.location.start.line >= start && m.location.end.line <= end;
/** Whether a mutant of the unit's file is the unit's: wholly on its lines, and in none of its holes. */
const holds = (u, m) => wholly(m, u.start, u.end) && !(u.holes ?? []).some(([a, b]) => wholly(m, a, b));

/**
 * A scope's weights from its merged mutation report: per file, per unit key,
 * the seconds its mutants took to test, rounded to a tenth. What
 * stryker.shard-weights.json holds; made from a full (nightly or forced) run,
 * since a mutant whose result was reused took no time. A cut function's
 * entry is an object: its own seconds under `''`, and each run of its
 * body's statements under its key.
 */
export function weightsFromReport(all, report) {
  const out = {};
  for (const u of all) {
    const mutants = report.files?.[u.file]?.mutants ?? [];
    const seconds = Math.round(mutants.filter((m) => holds(u, m)).reduce((sum, m) => sum + (m.duration ?? 0), 0) / 100) / 10;
    const file = (out[u.file] ??= {});
    if (u.within) (file[u.within] ??= {})[u.key] = seconds;
    else if (u.holes) (file[u.key] ??= {})[''] = seconds;
    else file[u.key] = seconds;
  }
  return out;
}

/**
 * What one shard mutates: `mutate`, Stryker's entries, and `holes`, the lines
 * inside them that are another shard's (`{ file: [[first, last], ...] }`).
 *
 * A file whose every unit is in the shard is named whole; otherwise one
 * `file:first-last` range per run of units that sit next to each other.
 *
 * A function cut inside (see `units`): the shard that holds the function's
 * own unit is given the whole function, and the runs of its body that
 * belong to other shards are its holes, which Stryker is told to ignore
 * (stryker-shard-holes.mjs) and `withinShard` leaves out. Only that way can
 * a range hold the body's block without holding everything in it. The other
 * shards are given their runs of the body as plain ranges, never joined to
 * a statement outside the function: a range that began above the function
 * would take in its signature.
 */
export function shardPlan(files, count, index, read, weights = null) {
  const all = units(files, read, weights);
  const mine = new Set(shardUnits(all, count, index, weights));
  const mutate = [];
  const holes = {};
  for (const file of files) {
    const fileUnits = all.filter((u) => u.file === file);
    if (fileUnits.length === 0) continue;
    if (fileUnits.every((u) => mine.has(u))) {
      mutate.push(file);
      continue;
    }
    let run = null;
    let inner = null;
    let cut = null;
    const flush = () => {
      for (const r of [run, inner]) if (r) mutate.push(`${file}:${r.start}-${r.end}`);
      run = null;
      inner = null;
    };
    for (const u of fileUnits) {
      if (u.within) {
        if (mine.has(cut)) {
          // Inside a range already: the whole function's.
          if (!mine.has(u)) (holes[file] ??= []).push([u.start, u.end]);
        } else if (!mine.has(u)) {
          if (inner) mutate.push(`${file}:${inner.start}-${inner.end}`);
          inner = null;
        } else if (inner) inner.end = u.end;
        else inner = { start: u.start, end: u.end };
        continue;
      }
      if (inner) mutate.push(`${file}:${inner.start}-${inner.end}`);
      inner = null;
      cut = u.holes ? u : null;
      if (mine.has(u)) {
        if (run) run.end = u.end;
        else run = { start: u.start, end: u.end };
      } else flush();
    }
    flush();
  }
  return { mutate, holes };
}

/** Stryker's `mutate` entries for one shard (see `shardPlan`). */
export function shardPatterns(files, count, index, read, weights = null) {
  return shardPlan(files, count, index, read, weights).mutate;
}

/**
 * One shard's report, keeping only the mutants its `mutate` entries hold.
 *
 * Stryker's incremental mode keeps earlier results for mutants outside the
 * current ranges and writes them into the report too. When a statement is
 * added, later statements move to other shards, so those kept results would
 * be counted again by the shard that now holds them, and could lift a score
 * past its floor. A file named whole keeps all its mutants; a `file:a-b`
 * range keeps those wholly on lines a to b, as Stryker reads the range.
 * A mutant wholly inside one of the shard's `holes` is another shard's:
 * here it is one Stryker was told to ignore, or an earlier result.
 */
export function withinShard(report, patterns, holes = {}) {
  const ranges = new Map();
  for (const p of patterns) {
    const m = /^(.*):(\d+)-(\d+)$/.exec(p);
    const [file, range] = m ? [m[1], [Number(m[2]), Number(m[3])]] : [p, null];
    if (!ranges.has(file)) ranges.set(file, []);
    ranges.get(file).push(range);
  }
  const files = {};
  for (const [file, entry] of Object.entries(report.files ?? {})) {
    const mine = ranges.get(file);
    if (!mine) continue;
    const inside = (m) => mine.some((r) => r === null || wholly(m, r[0], r[1])) && !(holes[file] ?? []).some(([a, b]) => wholly(m, a, b));
    const mutants = entry.mutants.filter(inside);
    if (mutants.length) files[file] = { ...entry, mutants };
  }
  return { ...report, files };
}
