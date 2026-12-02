// A Stryker ignorer for the lines inside a shard's ranges that are another
// shard's (#907).
//
// A function too dear for one shard is cut between the statements of its
// body (mutation-shards.mjs). The shard that holds the function's own
// mutants (the block that is its body, its signature) is given the whole
// function as its range: no narrower range holds the body's block. The
// statements of the body that other shards test are then this shard's
// "holes", and this plugin tells Stryker to make no mutant in them.
//
// It decides as Stryker's ranges do, by whole lines: a node wholly on the
// lines of a hole is ignored, and everything inside it with it (Stryker
// keeps an ignore until it leaves the node, ignorer-bookkeeper.js, 10.1.1).
// A node that only overlaps a hole is the function's own (its body's block
// starts above every hole and ends below them all: a function is cut only
// when each brace of its body has a line of its own, mutation-shards.mjs)
// and is mutated here.
//
// What it cannot get wrong for the score: mutation-shard-report.mjs trims
// each shard's report by the same holes (withinShard), so a mutant this
// plugin failed to ignore is tested twice and counted once, and one it
// ignored is left out of this shard's report whatever status it carries.
// That each mutant is in exactly one shard is held by a test that runs
// Stryker's own instrumenter over every cut file (mutation-shards.test.mjs).
//
// stryker.config.mjs hands the holes over in NIDHI_SHARD_HOLES, as
// `{ "<file>": [[first line, last line], ...] }`, before Stryker loads this.
import { relative, sep } from 'node:path';
import { PluginKind, declareValuePlugin } from '@stryker-mutator/api/plugin';

/** The name stryker.config.mjs gives among its `ignorers`. */
export const NAME = 'shard-holes';

/** The environment variable the holes travel in. */
export const HOLES_ENV = 'NIDHI_SHARD_HOLES';

/** What an ignored mutant says in the report. */
export const REASON = 'in another shard (mutation-shards.mjs)';

/** An ignorer for `holes`; `root` is what the files' names are relative to. */
export function ignorerFor(holes, root = process.cwd()) {
  return {
    shouldIgnore(path) {
      const loc = path.node?.loc;
      const filename = path.hub?.file?.opts?.filename;
      if (!loc || typeof filename !== 'string') return undefined;
      const mine = holes[relative(root, filename).split(sep).join('/')] ?? holes[filename];
      if (!mine) return undefined;
      return mine.some(([first, last]) => loc.start.line >= first && loc.end.line <= last) ? REASON : undefined;
    },
  };
}

/** Read when Stryker first asks, so the config has set the variable by then. */
let fromEnv = null;
export const strykerPlugins = [
  declareValuePlugin(PluginKind.Ignore, NAME, {
    shouldIgnore(path) {
      fromEnv ??= ignorerFor(JSON.parse(process.env[HOLES_ENV] || '{}'));
      return fromEnv.shouldIgnore(path);
    },
  }),
];
