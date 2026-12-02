#!/usr/bin/env node
// Measures what each statement costs to test, for stryker.shard-weights.json (#846).
//
//   gh run download <full mutation run id> --dir <dir>
//   node scripts/mutation-weights.mjs <dir> [--write]
//
// Reads every scope's reports from a FULL run of "Free tools mutation" (a
// nightly run, or a pull request whose cache was empty: a reused result took
// no time). Prints, per scope, what its shards would each take under the
// counts in stryker.shards.json, slowest and fastest, in summed test seconds,
// and which functions it cuts inside: one that alone costs more than half a
// shard's fair share is dealt by the statements of its body (#907).
// With --write, sets the weights of every scope cut into more than one shard.
//
// What a shard's seconds mean on a runner (measured Dec 1, 2026, four test
// processes): about 100 to 170 summed seconds a minute, and a run with no
// earlier results takes about half as long again. A shard of 1,500 s is
// then 9 to 15 minutes nightly and under 20 fresh, which is the limit.
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { cuttable, shardUnits, unitCosts, units, weightsFromReport } from './lib/checks/mutation-shards.mjs';
import { mergeReports } from './lib/checks/mutation-floors.mjs';

const [dir, flag] = process.argv.slice(2);
if (!dir) {
  console.error('usage: node scripts/mutation-weights.mjs <dir of downloaded mutation-* artifacts> [--write]');
  process.exit(2);
}
// The config needs a scope to load; any will do, since only its scope list is read.
process.env.STRYKER_SCOPE ??= 'inflation';
const { SCOPES, scopeFiles } = await import('../stryker.config.mjs');
const shards = JSON.parse(readFileSync('stryker.shards.json', 'utf8'));

const weights = {};
for (const scope of Object.keys(SCOPES)) {
  const reports = globSync(`${dir}/mutation-${scope}{,-*of*}/*.json`).map((f) => JSON.parse(readFileSync(f, 'utf8')));
  if (reports.length === 0) {
    console.error(`mutation-weights: no reports for ${scope} in ${dir}`);
    process.exit(2);
  }
  const files = scopeFiles(scope);
  const merged = mergeReports(reports);
  const count = shards[scope];
  // First by whole statements. A function that alone costs more than half a
  // shard's fair share is then cut between the statements of its body
  // (#907): its weight becomes an object, which is what tells
  // mutation-shards.mjs to cut it.
  const whole = units(files);
  const wholeWeights = weightsFromReport(whole, merged);
  const wholeCosts = unitCosts(whole, wholeWeights);
  const fair = wholeCosts.reduce((a, b) => a + b, 0) / count;
  const canCut = cuttable(files);
  const cut = {};
  whole.forEach((u, i) => {
    if (count > 1 && wholeCosts[i] > fair / 2 && canCut[u.file]?.includes(u.key)) (cut[u.file] ??= {})[u.key] = {};
  });
  const all = units(files, undefined, cut);
  const measured = weightsFromReport(all, merged);
  const costs = unitCosts(all, measured);
  const loads = Array.from({ length: count }, (_, i) =>
    shardUnits(all, count, i + 1, measured).reduce((sum, u) => sum + costs[all.indexOf(u)], 0),
  );
  const total = costs.reduce((a, b) => a + b, 0);
  const cutNames = Object.entries(cut).flatMap(([file, keys]) => Object.keys(keys).map((key) => `${file.split('/').pop()}: ${key.slice(0, 40)}`));
  console.log(
    `${scope}: ${Math.round(total)} s in all, dearest unit ${Math.round(Math.max(...costs))} s; ` +
      `${count} shard(s): slowest ${Math.round(Math.max(...loads))} s, fastest ${Math.round(Math.min(...loads))} s` +
      (cutNames.length ? `; cut inside: ${cutNames.join(' | ')}` : ''),
  );
  if (count > 1) weights[scope] = measured;
}
if (flag === '--write') {
  writeFileSync('stryker.shard-weights.json', `${JSON.stringify(weights, null, 2)}\n`);
  console.log('mutation-weights: stryker.shard-weights.json written');
}
