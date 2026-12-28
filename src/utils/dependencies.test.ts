/**
 * Dependency-change guard.
 *
 * This test snapshots the set of declared dependencies and devDependencies
 * for the project: every name, how each is pinned (`^`, `~` or exact) and
 * its major version (for a 0.x package, its minor: there a minor may break).
 * An added or removed package, a new major or a changed pin style fails the
 * test until the EXPECTED_* maps below are updated in the same commit/PR.
 *
 * A minor or patch bump inside the same major passes (owner and council,
 * Dec 2 2026): Dependabot's grouped minor-and-patch pull requests failed
 * here every day, by design, and waited for a hand edit. Such a bump is
 * still a reviewed change: it arrives as a pull request, the lockfile pins
 * the exact version with its integrity hash, and every required check runs
 * on it. The maps below are kept current when a person edits them, but a
 * version in them may lag what package.json says by a minor or a patch.
 *
 * Why it exists
 * -------------
 * The site is shipped via GitHub Pages and runs no server code, but it
 * pulls a non-trivial dependency tree at build time. Letting unreviewed
 * packages slip in (or letting a major bump merge silently) is a
 * supply-chain risk and a build-output risk. Forcing the snapshot to be
 * updated alongside such a package.json edit makes it a first-class,
 * code-reviewable event.
 *
 * If you intentionally added or removed a dependency, moved one to a new
 * major, or changed how one is pinned:
 *   1. update EXPECTED_DEPENDENCIES / EXPECTED_DEV_DEPENDENCIES below
 *   2. run `npm test` locally to confirm
 *   3. commit both changes together
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const pkgPath = resolve(here, '..', '..', 'package.json');
const lockPath = resolve(here, '..', '..', 'package-lock.json');

interface PackageJson {
  name: string;
  version: string;
  type?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  engines?: Record<string, string>;
  scripts?: Record<string, string>;
  allowScripts?: Record<string, boolean>;
  overrides?: Record<string, Record<string, string>>;
}

interface Lockfile {
  name: string;
  lockfileVersion: number;
  packages: Record<string, { version?: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string> }>;
}

const pkg: PackageJson = JSON.parse(readFileSync(pkgPath, 'utf8'));
// The reel renderer: its own package.json and lockfile.
const remotionPkg: PackageJson = JSON.parse(readFileSync(resolve(here, '..', '..', 'remotion', 'package.json'), 'utf8'));
const lock: Lockfile = JSON.parse(readFileSync(lockPath, 'utf8'));

function lockedVersions(name: string) {
  return Object.entries(lock.packages)
    .filter(([path]) => path.endsWith('node_modules/' + name))
    .map(([, entry]) => entry.version);
}

// -----------------------------------------------------------------------------
// EXPECTED dependency snapshot.
// Update these maps in the same PR as any package.json change.
// -----------------------------------------------------------------------------
// `dependencies` is what the build puts on the site; everything a script, a
// test or the build's own tooling needs is a devDependency. The pull request
// audit (`npm audit --omit=dev`) reads this split: it covers these packages
// and not the ones below.
const EXPECTED_DEPENDENCIES: Record<string, string> = {
  '@astrojs/react': '^7.1.11',
  '@astrojs/rss': '^4.0.18',
  '@astrojs/sitemap': '^3.7.6',
  astro: '^7.5.3',
  react: '^19.3.1',
  'react-dom': '^19.3.1',
};

const EXPECTED_DEV_DEPENDENCIES: Record<string, string> = {
  // Used by one offline script, the reel script writer
  // (scripts/lib/media/llm-script-writer.mjs). Nothing under src/ imports it.
  '@anthropic-ai/sdk': '^1.24.0',
  // Mutation testing (#790): run in CI on every pull request, so pinned
  // exactly, like tsx. Nothing under src/ imports them.
  // Reads the tools' top-level statements to cut the mutation shards
  // (scripts/lib/checks/mutation-shards.mjs, #846), as Stryker reads them.
  '@babel/parser': '7.29.21',
  // The plugins import the API directly and the shard test uses the instrumenter.
  '@stryker-mutator/api': '10.2.0',
  '@stryker-mutator/core': '10.2.0',
  '@stryker-mutator/instrumenter': '10.2.0',
  '@stryker-mutator/tap-runner': '10.2.0',
  // Component tests (*.dom.test.tsx): the five tools mounted in a test
  // browser. Pinned exactly, as test gates.
  '@testing-library/dom': '10.4.2',
  '@testing-library/react': '16.3.3',
  '@testing-library/user-event': '14.6.13',
  // Types for test/dom.ts, which `astro check` and `tsc` read.
  '@types/jsdom': '30.0.0',
  '@types/react': '^19.3.3',
  '@types/react-dom': '^19.3.0',
  // The accessibility pass of scripts/smoke-pages.mjs: injected into the
  // test browser, never into a page a visitor is served. Pinned exactly: it
  // gates the Build job, and a new axe version can add failures on its own.
  'axe-core': '4.14.1',
  // The generated-input tests (test/generated.ts, #930 to #934): many inputs
  // from a fixed seed, and a failing one shrunk to a small case. Pinned
  // exactly: another version could draw other inputs from the same seed, and
  // mutation results are reused between runs.
  'fast-check': '5.0.1',
  // Imported by src/utils/lessonRules.test.ts, to give headings the ids the
  // build gives them. Astro brings it too; named here so the test does not
  // depend on that.
  'github-slugger': '^2.0.0',
  // The test browser of the component tests (test/dom.ts). Pinned exactly.
  jsdom: '31.0.1',
  puppeteer: '^26.3.0',
  // Imported by scripts/render-logo-with-url.mjs. It was there only because
  // astro lists it as optional, so an astro update could have removed it.
  sharp: '^0.35.6',
  // Pinned exactly: it runs the test suite in CI, so a new version should
  // arrive as a reviewed bump, not be downloaded fresh on every run.
  tsx: '4.23.15',
  // Pinned exactly: `npm run typecheck` gates CI, and a compiler minor can add
  // errors on its own.
  typescript: '7.1.2',
  // astro.config.mjs minifies inline scripts and listCount.ts reads build settings.
  vite: '^8.4.2',
  // Imported by src/utils/lessonRules.test.ts, to read frontmatter the way
  // the content collections do. Astro brings it too.
  yaml: '^2.9.1',
};

const EXPECTED_NODE_ENGINE = '>=24.0.0';

// The install scripts npm may run (README, "Install scripts"). This list is
// the control: flipping a `false` to `true`, or approving another package,
// has to be changed here too. Puppeteer is approved by name, for whichever
// version the lockfile installs (owner and council, Dec 2 2026): npm takes
// an exact version or a name here, never a range, and an approval pinned to
// one version failed every Dependabot bump of it.
const EXPECTED_ALLOW_SCRIPTS: Record<string, boolean> = {
  puppeteer: true,
  esbuild: false,
  fsevents: false,
};
const EXPECTED_REMOTION_ALLOW_SCRIPTS: Record<string, boolean> = {
  esbuild: false,
  fsevents: false,
};
const EXPECTED_LOCKFILE_VERSION = 3;

// -----------------------------------------------------------------------------

describe('package.json: dependencies snapshot', () => {
  it('declares exactly the expected runtime dependencies, each on its expected line', () => {
    assert.deepEqual(
      lines(pkg.dependencies ?? {}),
      lines(EXPECTED_DEPENDENCIES),
      buildHint('dependencies', pkg.dependencies ?? {}, EXPECTED_DEPENDENCIES),
    );
  });

  it('declares exactly the expected devDependencies, each on its expected line', () => {
    assert.deepEqual(
      lines(pkg.devDependencies ?? {}),
      lines(EXPECTED_DEV_DEPENDENCIES),
      buildHint(
        'devDependencies',
        pkg.devDependencies ?? {},
        EXPECTED_DEV_DEPENDENCIES,
      ),
    );
  });

  it('reads a version line as the pin style and the major, or the minor of a 0.x', () => {
    // A minor or a patch stays on its line; a major, a 0.x minor or another pin style leaves it.
    assert.equal(line('^25.19.0'), '^25');
    assert.equal(line('^25.20.3'), '^25');
    assert.equal(line('^26.0.0'), '^26');
    assert.equal(line('25.19.0'), '25');
    assert.equal(line('~25.19.0'), '~25');
    assert.equal(line('^0.35.6'), '^0.35');
    assert.equal(line('^0.36.0'), '^0.36');
    assert.equal(line('0.35.6'), '0.35');
    // Anything that is not one plain version is its own line: it must match to the letter.
    for (const spec of ['*', 'latest', '>=25.0.0', '^25.19.0 || ^26.0.0', 'npm:other@^1.0.0', 'github:someone/thing', '^25.19', '^25.19.0-beta.1']) {
      assert.equal(line(spec), spec);
    }
    assert.deepEqual(lines({ b: '^2.1.0', a: '1.2.3' }), { a: '1', b: '^2' });
  });

  it('pins the Node engine range', () => {
    assert.equal(
      pkg.engines?.node,
      EXPECTED_NODE_ENGINE,
      `package.json "engines.node" changed (got "${pkg.engines?.node}", expected "${EXPECTED_NODE_ENGINE}"). If this is intentional, update EXPECTED_NODE_ENGINE in src/utils/dependencies.test.ts.`,
    );
  });

  it('overrides exactly the expected packages, each to one exact version', () => {
    // Stryker 10.2.0 still needs these three pins for packages with
    // security advisories (moderate, development only: neither reaches the
    // site). Each override forces the patched release, and only inside Stryker's own
    // tree, so a future dependency that pulls these in is not touched. Drop an
    // override once Stryker's own dependencies reach the patched version
    // (npm ls qs minimatch), and never add one without a reason here.
    //   qs 6.16.1: typed-rest-client 2.3 pins 6.15.1 (GHSA advisories on
    //     qs.stringify crashes).
    //   minimatch 11.0.10: Stryker pins ~10.2.4, and only 11.0.1 and later
    //     fix the pattern-expansion denial of service.
    //   glob 14.0.6: the tap runner pins 13, and only 14.0.2 and later fix
    //     the AbortSignal cancellation bypass (GHSA-3g3m-2fjr-6pw4).
    const pins = { qs: '6.16.1', minimatch: '11.0.10', glob: '14.0.6' };
    // SVGO 4.1.0 still selects css-select 6 (domutils 3, GHSA-42h4-gpjh-8xhf)
    // and css-what 7 (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff).
    // Only css-select 7 supports the patched domutils API. Remove these pins
    // when SVGO accepts the fixed versions itself. Check npm ls and SVG output.
    assert.deepEqual(pkg.overrides ?? {}, {
      'svgo@4.1.0': { 'css-select': '7.0.0', 'css-what': '8.1.0' },
      '@stryker-mutator/core': pins,
      '@stryker-mutator/tap-runner': pins,
    });
  });

  it('resolves the reviewed SVG selector dependencies without older nested copies', () => {
    for (const [name, version] of Object.entries({ 'css-select': '7.0.0', 'css-what': '8.1.0', domutils: '4.1.2' })) {
      assert.deepEqual(lockedVersions(name), [version], name);
    }
  });

  it('uses one Vite installation and one matching set of Stryker packages', () => {
    assert.ok(lock.packages['node_modules/vite']?.version);
    assert.equal(lockedVersions('vite').length, 1);
    const dev = pkg.devDependencies ?? {};
    for (const [name, pin] of Object.entries(dev)) {
      if (!name.startsWith('@stryker-mutator/')) continue;
      assert.equal(pin, dev['@stryker-mutator/core'], name);
      assert.deepEqual(lockedVersions(name), [pin], name);
    }
  });

  it('does not declare optionalDependencies, peerDependencies, or bundleDependencies', () => {
    // These would change the install graph in ways the snapshot above does
    // not cover, so they're forbidden by default. Unblock by extending the
    // snapshot if a real need arises.
    const extra = pkg as unknown as Record<string, unknown>;
    assert.equal(
      extra.optionalDependencies,
      undefined,
      'optionalDependencies are not allowed; extend the snapshot test if needed.',
    );
    assert.equal(
      extra.peerDependencies,
      undefined,
      'peerDependencies are not allowed; extend the snapshot test if needed.',
    );
    assert.equal(
      extra.bundleDependencies,
      undefined,
      'bundleDependencies are not allowed; extend the snapshot test if needed.',
    );
    assert.equal(
      extra.bundledDependencies,
      undefined,
      'bundledDependencies are not allowed; extend the snapshot test if needed.',
    );
  });
});

describe('package.json: install scripts', () => {
  it('approves and denies exactly the expected install scripts', () => {
    assert.deepEqual(
      pkg.allowScripts ?? {},
      EXPECTED_ALLOW_SCRIPTS,
      'package.json "allowScripts" changed. Read what the script does first (README, "Install scripts"), then update EXPECTED_ALLOW_SCRIPTS in src/utils/dependencies.test.ts.',
    );
    assert.deepEqual(
      remotionPkg.allowScripts ?? {},
      EXPECTED_REMOTION_ALLOW_SCRIPTS,
      'remotion/package.json "allowScripts" changed; update EXPECTED_REMOTION_ALLOW_SCRIPTS in src/utils/dependencies.test.ts.',
    );
  });

  it('every approval is for a package this project declares and the lockfile installs', () => {
    // An approval is by name, so it must be the name of something chosen
    // here, never of a package that only arrives through another one.
    const { packages } = lock;
    const declared = { ...pkg.dependencies, ...pkg.devDependencies };
    for (const [entry, allowed] of Object.entries(pkg.allowScripts ?? {})) {
      if (!allowed) continue;
      assert.ok(entry in declared, `allowScripts approves "${entry}", which package.json does not declare`);
      assert.ok(packages[`node_modules/${entry}`]?.version, `allowScripts approves "${entry}", which the lockfile does not install`);
    }
  });
});

describe('remotion/package.json: the same pins as the site', () => {
  const dev = remotionPkg.devDependencies ?? {};
  const all = { ...remotionPkg.dependencies, ...dev };

  it('runs tsx and typescript pinned as the site pins them, on the same major', () => {
    // The Remotion job type-checks with them, so the reasons above apply.
    // The two projects get separate Dependabot pull requests, so the same
    // exact version would fail whichever came first.
    assert.equal(line(dev.tsx), line(pkg.devDependencies!.tsx));
    assert.equal(line(dev.typescript), line(pkg.devDependencies!.typescript));
  });

  it('keeps every Remotion package on one version range', () => {
    // Remotion requires all its packages on the same version; one lower
    // range allows a mismatch when the lockfile is rebuilt.
    const ranges = Object.entries(all).filter(([name]) => name === 'remotion' || name.startsWith('@remotion/'));
    assert.deepEqual(ranges.map(([name]) => name).sort(), [
      '@remotion/bundler', '@remotion/cli', '@remotion/renderer', 'remotion',
    ]);
    assert.deepEqual([...new Set(ranges.map(([, range]) => range))], [all.remotion], JSON.stringify(ranges));
  });

  it('asks for the same Node', () => {
    assert.equal(remotionPkg.engines?.node, EXPECTED_NODE_ENGINE);
  });
});

describe('package-lock.json: present and matches package.json', () => {
  it('exists and is lockfile v3', () => {
    assert.equal(
      lock.lockfileVersion,
      EXPECTED_LOCKFILE_VERSION,
      `Unexpected lockfileVersion ${lock.lockfileVersion}; expected ${EXPECTED_LOCKFILE_VERSION}. Did npm change major versions, or was the file regenerated with a different npm?`,
    );
  });

  it('lockfile project name matches package.json', () => {
    assert.equal(lock.name, pkg.name);
  });

  it('every declared dependency appears in the lockfile (no drift)', () => {
    // The lockfile root has a "packages" map; the empty-string key is the
    // root project and lists `dependencies` + `devDependencies` it locks.
    const root = lock.packages[''];
    assert.ok(root, 'package-lock.json is missing a root packages[""] entry');

    const lockedRuntime = root.dependencies ?? {};
    const lockedDev = root.devDependencies ?? {};

    for (const name of Object.keys(EXPECTED_DEPENDENCIES)) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(lockedRuntime, name),
        `${name} is in package.json but missing from package-lock.json. Run \`npm install\` to refresh the lockfile.`,
      );
    }
    for (const name of Object.keys(EXPECTED_DEV_DEPENDENCIES)) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(lockedDev, name),
        `${name} is in package.json (dev) but missing from package-lock.json. Run \`npm install\` to refresh the lockfile.`,
      );
    }
  });
});

// -----------------------------------------------------------------------------

/** Build a clear failure message that diffs actual vs expected dep maps. */
/**
 * The line a version spec is on: how it is pinned and its major, or for a
 * 0.x version its minor (which may break as a major does). A spec that is not
 * one plain version (a tag, a range, an address) is its own line.
 */
function line(spec: string): string {
  const plain = /^(\^|~|)(\d+)\.(\d+)\.\d+$/.exec(spec);
  if (!plain) return spec;
  return plain[2] === '0' ? `${plain[1]}0.${plain[3]}` : `${plain[1]}${plain[2]}`;
}
/** Every package's line, by name in order, so two maps compare by name and line. */
function lines(specs: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.keys(specs).sort().map((name) => [name, line(specs[name])]));
}

function buildHint(
  label: string,
  actual: Record<string, string>,
  expected: Record<string, string>,
): string {
  const added: string[] = [];
  const removed: string[] = [];
  const changed: string[] = [];

  for (const [k, v] of Object.entries(actual)) {
    if (!(k in expected)) added.push(`${k}@${v}`);
    else if (line(expected[k]) !== line(v)) changed.push(`${k}: ${expected[k]} → ${v}`);
  }
  for (const k of Object.keys(expected)) {
    if (!(k in actual)) removed.push(k);
  }

  const parts: string[] = [];
  if (added.length) parts.push(`Added: ${added.join(', ')}`);
  if (removed.length) parts.push(`Removed: ${removed.join(', ')}`);
  if (changed.length) parts.push(`Changed: ${changed.join(', ')}`);

  return [
    `${label} snapshot mismatch.`,
    ...parts,
    `If intentional, update EXPECTED_${label === 'dependencies' ? 'DEPENDENCIES' : 'DEV_DEPENDENCIES'} in src/utils/dependencies.test.ts.`,
  ].join('\n  ');
}
