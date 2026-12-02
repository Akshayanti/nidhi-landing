import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Instrumenter } from '@stryker-mutator/instrumenter';
import { cuttable, shardPatterns, shardPlan, shardUnits, topLevelSpans, unitCosts, units, weightsFromReport, withinShard } from './mutation-shards.mjs';
import { REASON, ignorerFor } from './stryker-shard-holes.mjs';
import { mergeReports, partScores } from './mutation-floors.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');

/** Which shards' patterns hold the lines first to last of `file` (whole names hold all). */
function holders(patternsByShard, file, first, last) {
  const out = [];
  patternsByShard.forEach((patterns, i) => {
    for (const p of patterns) {
      if (p === file) out.push(i + 1);
      const m = /^(.*):(\d+)-(\d+)$/.exec(p);
      if (m && m[1] === file && Number(m[2]) <= first && Number(m[3]) >= last) out.push(i + 1);
    }
  });
  return out;
}

describe('mutation shards are cut only between top-level statements (#846)', () => {
  const source = [
    'export const a = 1; export const b = 2;', // two statements on one line
    'export function f(x: number) {',
    '  if (x > 1) return x;',
    '  return 0;',
    '}',
    '// a comment between statements',
    'export const g = (y: number) => y * 2;',
  ].join('\n');
  const read = () => source;

  it('never separates two statements that share a line', () => {
    assert.deepEqual(units(['x.ts'], read).map((u) => [u.start, u.end]), [[1, 1], [2, 5], [7, 7]]);
  });

  it('puts every unit in exactly one shard, and a function whole', () => {
    for (const count of [1, 2, 3, 5]) {
      const byShard = Array.from({ length: count }, (_, i) => shardPatterns(['x.ts'], count, i + 1, read));
      for (const [first, last] of [[1, 1], [2, 5], [7, 7]]) {
        assert.equal(holders(byShard, 'x.ts', first, last).length, 1, `${count} shards, lines ${first}-${last}`);
      }
    }
  });

  it('refuses a shard outside its count', () => {
    assert.throws(() => shardUnits([], 2, 3));
    assert.throws(() => shardUnits([], 0, 1));
  });

  it('reads JSX and TypeScript as Stryker does', () => {
    assert.deepEqual(topLevelSpans('y.tsx', 'export const C = () => <div>{1 as number}</div>;\n'), [[1, 1]]);
  });
});

describe('every top-level statement of every sharded scope is in exactly one shard', () => {
  const shards = JSON.parse(readFileSync(join(ROOT, 'stryker.shards.json'), 'utf8'));
  for (const [scope, count] of Object.entries(shards)) {
    if (count === 1) continue;
    it(`${scope}, in ${count} shards`, async () => {
      process.env.STRYKER_SCOPE = scope;
      const byShard = [];
      for (let i = 1; i <= count; i++) {
        process.env.STRYKER_SHARD = `${i}/${count}`;
        const { default: config } = await import(`../../../stryker.config.mjs?${scope}-${i}`);
        byShard.push(config.mutate);
      }
      delete process.env.STRYKER_SHARD;
      const files = [...new Set(byShard.flat().map((p) => p.replace(/:\d+-\d+$/, '')))];
      assert.ok(files.length > 0);
      for (const file of files) {
        for (const [first, last] of topLevelSpans(file, readFileSync(join(ROOT, file), 'utf8'))) {
          assert.equal(holders(byShard, file, first, last).length, 1, `${file} lines ${first}-${last}`);
        }
      }
    });
  }
});

describe('a sharded scope is scored as one (#846)', () => {
  const at = (line, status) => ({ status, mutatorName: 'X', location: { start: { line, column: 0 }, end: { line, column: 1 } } });
  it('adds each file’s mutants from every shard', () => {
    const merged = mergeReports([
      { files: { 'src/utils/x.ts': { mutants: [at(1, 'Killed')] } } },
      { files: { 'src/utils/x.ts': { mutants: [at(2, 'Survived')] }, 'src/components/X.tsx': { mutants: [at(1, 'Killed')] } } },
    ]);
    assert.equal(merged.files['src/utils/x.ts'].mutants.length, 2);
    assert.equal(partScores(merged).logic, 50);
    assert.equal(partScores(merged).component, 100);
  });
});

describe('a shard keeps only its own mutants (#846)', () => {
  const mutant = (line, endLine = line, mutatorName = 'X') => ({ mutatorName, replacement: 'r', status: 'Killed', location: { start: { line, column: 0 }, end: { line: endLine, column: 9 } } });

  it('drops earlier results outside its ranges, and files it does not hold', () => {
    const report = { files: {
      'a.ts': { mutants: [mutant(2), mutant(5), mutant(9), mutant(4, 7)] },
      'b.ts': { mutants: [mutant(1)] },
      'c.ts': { mutants: [mutant(1)] },
    } };
    const kept = withinShard(report, ['a.ts:1-5', 'b.ts']);
    assert.deepEqual(kept.files['a.ts'].mutants.map((m) => m.location.start.line), [2, 5]);
    assert.equal(kept.files['b.ts'].mutants.length, 1);
    assert.ok(!('c.ts' in kept.files));
  });

  it('a statement added before others moves them, and no mutant is counted twice', () => {
    // Before: three statements dealt to two shards. After: one added at the top.
    const before = ['export const a = 1;', 'export const b = 2;', 'export const c = 3;'].join('\n');
    const after = ['export const z = 0;', 'export const a = 1;', 'export const b = 2;', 'export const c = 3;'].join('\n');
    // Each shard's cached report still holds every mutant it has ever seen.
    const all = (lines) => ({ files: { 'x.ts': { mutants: lines.map((l) => mutant(l)) } } });
    const reports = [1, 2].map((i) => withinShard(all([1, 2, 3, 4]), shardPatterns(['x.ts'], 2, i, () => after)));
    const merged = mergeReports(reports);
    assert.deepEqual(merged.files['x.ts'].mutants.map((m) => m.location.start.line).sort(), [1, 2, 3, 4]);
    // Without the trim, the shards' cached results overlap and the merge refuses them.
    assert.throws(() => mergeReports([all([1, 2, 3, 4]), all([1, 2, 3, 4])]), /in two shard reports/);
    assert.equal(units(['x.ts'], () => before).length, 3);
  });

  it('the merge fails on a mutant in two reports, rather than count it twice', () => {
    const one = { files: { 'x.ts': { mutants: [mutant(3)] } } };
    assert.throws(() => mergeReports([one, one]), /in two shard reports/);
  });
});

describe('a scope can be dealt by what its statements cost to test (#848)', () => {
  const source = [
    'f();',
    'export function f() {',
    '  return 1;',
    '}',
    'f();',
    'export const g = 2;',
    'export const h = 3;',
  ].join('\n');
  const read = () => source;
  const all = units(['x.ts'], read);

  it('names each unit by its first line, numbering a repeated one', () => {
    assert.deepEqual(all.map((u) => u.key), ['f();', 'export function f() {', 'f();#2', 'export const g = 2;', 'export const h = 3;']);
  });

  it('deals the dearest first, each to the lightest shard, every unit once', () => {
    const weights = { 'x.ts': { 'f();': 1, 'export function f() {': 9, 'f();#2': 5, 'export const g = 2;': 4, 'export const h = 3;': 1 } };
    const byShard = [1, 2].map((i) => shardUnits(all, 2, i, weights).map((u) => u.key));
    // 9 to the first; 5, 4 to the second (9 against 5, then 9 against 9); 1 and 1 to the first then the second.
    assert.deepEqual(byShard, [['f();', 'export function f() {'], ['f();#2', 'export const g = 2;', 'export const h = 3;']]);
    for (const count of [1, 2, 3, 4]) {
      const dealt = Array.from({ length: count }, (_, i) => shardUnits(all, count, i + 1, weights)).flat();
      assert.equal(dealt.length, all.length);
      assert.equal(new Set(dealt).size, all.length);
    }
  });

  it('gives the same shards every time, ties to the earlier unit and the lower shard', () => {
    const even = { 'x.ts': Object.fromEntries(all.map((u) => [u.key, 2])) };
    const once = [1, 2, 3].map((i) => shardUnits(all, 3, i, even).map((u) => u.start));
    assert.deepEqual(once, [[1, 6], [2, 7], [5]]);
    assert.deepEqual([1, 2, 3].map((i) => shardUnits(all, 3, i, even).map((u) => u.start)), once);
  });

  it('costs a unit it has no weight for by its lines, at the measured rate', () => {
    assert.deepEqual(unitCosts(all, { 'x.ts': { 'f();': 2 } }), [2, 6, 2, 2, 2]);
    assert.deepEqual(unitCosts(all, {}), [1, 3, 1, 1, 1]);
  });

  it('cuts weighted shards between statements too', () => {
    const weights = { 'x.ts': { 'export function f() {': 9 } };
    const byShard = [1, 2].map((i) => shardPatterns(['x.ts'], 2, i, read, weights));
    for (const [first, last] of [[1, 1], [2, 4], [5, 5], [6, 6], [7, 7]]) {
      assert.equal(holders(byShard, 'x.ts', first, last).length, 1, `lines ${first}-${last}`);
    }
  });

  it('reads the weights off a report: each unit’s mutants’ test time, in seconds', () => {
    const at = (line, duration) => ({ location: { start: { line }, end: { line } }, duration });
    const report = { files: { 'x.ts': { mutants: [at(1, 1_000), at(3, 2_000), at(3, 1_449), at(6, undefined)] } } };
    assert.deepEqual(weightsFromReport(all, report), { 'x.ts': { 'f();': 1, 'export function f() {': 3.4, 'f();#2': 0, 'export const g = 2;': 0, 'export const h = 3;': 0 } });
  });
});

describe('the checked-in shard weights', () => {
  const weights = JSON.parse(readFileSync(join(ROOT, 'stryker.shard-weights.json'), 'utf8'));
  const shards = JSON.parse(readFileSync(join(ROOT, 'stryker.shards.json'), 'utf8'));

  it('weigh only scopes cut into shards, files that exist, in seconds', () => {
    for (const [scope, files] of Object.entries(weights)) {
      assert.ok(shards[scope] > 1, `${scope} is not cut into shards`);
      for (const [file, byKey] of Object.entries(files)) {
        assert.ok(existsSync(join(ROOT, file)), `${scope}: ${file} does not exist`);
        // A number, or for a function cut inside, a number per run of its body's statements.
        for (const [key, entry] of Object.entries(byKey)) {
          for (const [inner, seconds] of typeof entry === 'object' && entry !== null ? Object.entries(entry) : [['', entry]]) {
            assert.ok(typeof seconds === 'number' && Number.isFinite(seconds) && seconds >= 0, `${file} ${key} ${inner}: ${seconds}`);
          }
        }
      }
    }
  });

  it('name statements the files still have, most of them', () => {
    for (const [, files] of Object.entries(weights)) {
      for (const [file, byKey] of Object.entries(files)) {
        const all = units([join(ROOT, file)], undefined, { [join(ROOT, file)]: byKey });
        const keys = new Set(all.filter((u) => !u.within).map((u) => u.key));
        const known = Object.keys(byKey).filter((k) => keys.has(k)).length;
        assert.ok(known >= 0.8 * Object.keys(byKey).length, `${file}: most weights name statements it no longer has; measure again`);
        // A weight that says "cut inside" names a function that can be, and most of its body's statements.
        for (const [key, entry] of Object.entries(byKey)) {
          if (typeof entry !== 'object') continue;
          assert.ok(cuttable([join(ROOT, file)])[join(ROOT, file)]?.includes(key), `${file}: ${key} is weighed as cut inside, and is no longer a function with a body to cut; measure again`);
          const inner = new Set(all.filter((u) => u.within === key).map((u) => u.key));
          const names = Object.keys(entry).filter((k) => k !== '');
          assert.ok(names.filter((k) => inner.has(k)).length >= 0.8 * names.length, `${file}: ${key}: most weights name statements its body no longer has; measure again`);
        }
      }
    }
  });
});

describe('a function too dear for one shard is cut between the statements of its body (#907)', () => {
  const source = [
    'const before = 1;',                       // 1
    'export function Big({ a = [] }) {',       // 2
    '  const x = a.length > 0;',               // 3
    '  const y = x ? 1 : 2; const z = y + 1;', // 4: two statements on one line
    '  if (z > 2) {',                          // 5
    '    return z * 2;',                       // 6
    '  }',                                     // 7
    '  return z - 1;',                         // 8
    '}',                                       // 9
    'function small() { return 1; }',          // 10
    'export const after = () => 2;',           // 11
  ].join('\n');
  const read = () => source;
  const cut = { 'x.ts': { 'export function Big({ a = [] }) {': {} } };

  it('only where the weights say so, and only a function with two statements or more', () => {
    assert.deepEqual(units(['x.ts'], read).map((u) => [u.start, u.end]), [[1, 1], [2, 9], [10, 10], [11, 11]]);
    assert.deepEqual(units(['x.ts'], read, { 'x.ts': { 'export function Big({ a = [] }) {': 12 } }).length, 4, 'a number is a whole statement');
    assert.deepEqual(units(['x.ts'], read, { 'x.ts': { 'function small() { return 1; }': {}, 'const before = 1;': {} } }).length, 4, 'one statement in the body, or not a function');
    assert.deepEqual(cuttable(['x.ts'], read), { 'x.ts': ['export function Big({ a = [] }) {'] });
  });

  it('never a function with a brace of its body on a statement\'s line: a shard of its first and last lines would hold its block too', () => {
    // The council's case (Dec 2 2026): two shards, the function's own unit dear
    // enough to stand alone, so both statements go to the other shard and its
    // lines 1 to 2 are the whole function, block and all.
    for (const compact of [
      'function f() { const a = 1;\n  return a + 1; }',
      'function f() { const a = 1;\n  return a + 1;\n}',
      'function f() {\n  const a = 1;\n  return a + 1; }',
    ]) {
      const one = () => compact;
      const weights = { 'x.ts': { [compact.split('\n')[0]]: { '': 100, 'const a = 1;': 10, 'return a + 1;': 10 } } };
      assert.deepEqual(cuttable(['x.ts'], one), {}, compact);
      assert.deepEqual(units(['x.ts'], one, weights).map((u) => [u.holes ?? null, u.within ?? null]), [[null, null]], compact);
      const plans = [1, 2].map((i) => shardPlan(['x.ts'], 2, i, one, weights));
      assert.deepEqual(plans.map((p) => p.holes), [{}, {}], compact);
      assert.equal(plans.filter((p) => p.mutate.length > 0).length, 1, 'the whole function is in one shard');
    }
    // With each brace on its own line it is cut, and no body line holds the block.
    const apart = () => 'function f() {\n  const a = 1;\n  return a + 1;\n}';
    assert.deepEqual(cuttable(['x.ts'], apart), { 'x.ts': ['function f() {'] });
  });

  it('into the function itself, with holes, and one unit per run of statements', () => {
    const all = units(['x.ts'], read, cut);
    assert.deepEqual(all.map((u) => [u.start, u.end, u.within ?? null, u.holes ?? null]), [
      [1, 1, null, null],
      [2, 9, null, [[3, 3], [4, 4], [5, 7], [8, 8]]],
      [3, 3, 'export function Big({ a = [] }) {', null],
      [4, 4, 'export function Big({ a = [] }) {', null],
      [5, 7, 'export function Big({ a = [] }) {', null],
      [8, 8, 'export function Big({ a = [] }) {', null],
      [10, 10, null, null],
      [11, 11, null, null],
    ]);
    assert.deepEqual(all.filter((u) => u.within).map((u) => u.key), ['const x = a.length > 0;', 'const y = x ? 1 : 2; const z = y + 1;', 'if (z > 2) {', 'return z - 1;']);
  });

  it('weighs the function\'s own mutants apart from its statements\', and deals them by those weights', () => {
    const at = (line, endLine, duration) => ({ location: { start: { line, column: 0 }, end: { line: endLine, column: 1 } }, duration });
    const report = { files: { 'x.ts': { mutants: [at(2, 9, 500), at(2, 2, 250), at(3, 3, 1000), at(4, 4, 2000), at(6, 6, 3000), at(8, 8, 4000), at(10, 10, 100)] } } };
    const all = units(['x.ts'], read, cut);
    const weights = weightsFromReport(all, report);
    assert.deepEqual(weights, { 'x.ts': {
      'const before = 1;': 0,
      'export function Big({ a = [] }) {': { '': 0.8, 'const x = a.length > 0;': 1, 'const y = x ? 1 : 2; const z = y + 1;': 2, 'if (z > 2) {': 3, 'return z - 1;': 4 },
      'function small() { return 1; }': 0.1,
      'export const after = () => 2;': 0,
    } });
    assert.deepEqual(unitCosts(all, weights), [0, 0.8, 1, 2, 3, 4, 0.1, 0]);
    // Read back, the weights cut the same function.
    assert.deepEqual(units(['x.ts'], read, weights), all);
    // A statement added to the body has no weight: costed by its lines.
    const grown = units(['x.ts'], () => source.replace('  return z - 1;', '  const added = 1;\n  return z - 1;'), weights);
    assert.ok(unitCosts(grown, weights)[grown.findIndex((u) => u.key === 'const added = 1;')] > 0);
  });

  it('gives the whole function to the shard that holds its own mutants, with the other shards\' statements as holes', () => {
    const weights = { 'x.ts': { 'const before = 1;': 1, 'export function Big({ a = [] }) {': { '': 1, 'const x = a.length > 0;': 10, 'const y = x ? 1 : 2; const z = y + 1;': 9, 'if (z > 2) {': 8, 'return z - 1;': 7 }, 'function small() { return 1; }': 1, 'export const after = () => 2;': 1 } };
    const plans = [1, 2].map((i) => shardPlan(['x.ts'], 2, i, read, weights));
    // Dearest first, each to the lightest: 10 | 9, 8 | 7, then the ones.
    assert.deepEqual(plans, [
      { mutate: ['x.ts:1-1', 'x.ts:3-3', 'x.ts:8-8', 'x.ts:10-10'], holes: {} },
      { mutate: ['x.ts:2-9', 'x.ts:11-11'], holes: { 'x.ts': [[3, 3], [8, 8]] } },
    ]);
    // A range inside the function never reaches above it or below it.
    for (const { mutate } of plans) for (const p of mutate) {
      const [, a, b] = /:(\d+)-(\d+)$/.exec(p).map(Number);
      assert.ok((a >= 3 && b <= 8) || a === 2 || b < 2 || a > 9, p);
    }
    // One shard: the file whole, no holes.
    assert.deepEqual(shardPlan(['x.ts'], 1, 1, read, weights), { mutate: ['x.ts'], holes: {} });
  });

  it('a shard\'s report leaves out what is in its holes', () => {
    const at = (line, endLine, status = 'Killed') => ({ status, mutatorName: 'm', replacement: `${line}`, location: { start: { line, column: 0 }, end: { line: endLine, column: 1 } } });
    const report = { files: { 'x.ts': { mutants: [at(2, 9), at(2, 2), at(3, 3, 'Ignored'), at(4, 4), at(6, 6), at(8, 8, 'Ignored'), at(11, 11)] } } };
    const kept = withinShard(report, ['x.ts:2-9', 'x.ts:11-11'], { 'x.ts': [[3, 3], [8, 8]] });
    assert.deepEqual(kept.files['x.ts'].mutants.map((m) => m.location.start.line), [2, 2, 4, 6, 11]);
    assert.deepEqual(withinShard(report, ['x.ts:2-9'], {}).files['x.ts'].mutants.length, 6);
  });
});

// The proof that cutting inside a function loses no mutant and tests none
// twice: Stryker's own instrumenter (the code that decides which mutants a
// run has) is run over each file as each shard would have it, with the
// shard's ranges and the ignorer for its holes, and what the shards hold
// between them is compared with the file instrumented whole.
describe('every mutant of a file cut inside is in exactly one shard, by Stryker\'s own count (#907)', () => {
  const shards = JSON.parse(readFileSync(join(ROOT, 'stryker.shards.json'), 'utf8'));
  const quiet = { isTraceEnabled: () => false, isDebugEnabled: () => false, isInfoEnabled: () => false, isWarnEnabled: () => false, isErrorEnabled: () => false, isFatalEnabled: () => false, trace() {}, debug() {}, info() {}, warn() {}, error() {}, fatal() {} };
  const idOf = (m) => `${m.location.start.line}:${m.location.start.column}-${m.location.end.line}:${m.location.end.column} ${m.mutatorName} ${m.replacement ?? ''}`;
  // A `file:first-last` entry as Stryker reads it (project-reader.js, 10.1.1).
  const rangeOf = (first, last) => ({ start: { line: first - 1, column: 0 }, end: { line: last - 1, column: Number.MAX_SAFE_INTEGER } });
  const mutantsOf = async (file, mutate, holes) => {
    const { mutants } = await new Instrumenter(quiet).instrument(
      [{ name: join(ROOT, file), content: readFileSync(join(ROOT, file), 'utf8'), mutate }],
      { plugins: null, excludedMutations: [], ignorers: [ignorerFor(holes, ROOT)] },
    );
    // The instrumenter counts lines from 0; a report, and a range, from 1.
    const oneBased = ({ line, column }) => ({ line: line + 1, column });
    return mutants.map((m) => ({ ...m, location: { start: oneBased(m.location.start), end: oneBased(m.location.end) } }));
  };

  let cutFiles = 0;
  for (const [scope, count] of Object.entries(shards)) {
    if (count === 1) continue;
    it(`${scope}, in ${count} shards`, async () => {
      process.env.STRYKER_SCOPE = scope;
      const plans = [];
      for (let i = 1; i <= count; i++) {
        process.env.STRYKER_SHARD = `${i}/${count}`;
        const config = await import(`../../../stryker.config.mjs?holes-${scope}-${i}`);
        plans.push({ mutate: config.default.mutate, holes: config.HOLES });
      }
      delete process.env.STRYKER_SHARD;
      const files = [...new Set(plans.flatMap((p) => Object.keys(p.holes)))];
      cutFiles += files.length;
      for (const file of files) {
        const whole = (await mutantsOf(file, true, {})).filter((m) => m.status !== 'Ignored').map(idOf);
        assert.ok(whole.length > 100, `${file}: ${whole.length} mutants`);
        assert.equal(new Set(whole).size, whole.length, `${file}: two mutants look the same`);
        const held = [];
        for (const { mutate, holes } of plans) {
          const mine = mutate.filter((p) => p === file || p.startsWith(`${file}:`));
          if (mine.length === 0) continue;
          const ranges = mine.includes(file) ? true : mine.map((p) => /:(\d+)-(\d+)$/.exec(p)).map((m) => rangeOf(Number(m[1]), Number(m[2])));
          const made = await mutantsOf(file, ranges, holes);
          // What Stryker would test here: what it made and was not told to ignore.
          const tested = made.filter((m) => m.status !== 'Ignored');
          // What the shard's report keeps (mutation-shard-report.mjs).
          const kept = withinShard({ files: { [file]: { mutants: made } } }, mutate, holes).files[file]?.mutants ?? [];
          // A mutant the source itself switches off (a `// Stryker disable` line) stays in the report as ignored, as before.
          assert.deepEqual(kept.filter((m) => m.statusReason === REASON).map(idOf), [], `${file}: a mutant ignored as another shard's is kept in a report`);
          const live = kept.filter((m) => m.status !== 'Ignored');
          assert.deepEqual(tested.map(idOf).sort(), live.map(idOf).sort(), `${file}: what a shard tests is what its report keeps`);
          held.push(...live.map(idOf));
        }
        assert.equal(new Set(held).size, held.length, `${file}: a mutant is in two shards`);
        assert.deepEqual(held.sort(), whole.sort(), `${file}: the shards hold exactly the file's mutants`);
      }
    });
  }

  it('and some file is cut inside, so the test above is not empty', () => {
    assert.ok(cutFiles > 0);
  });
});
