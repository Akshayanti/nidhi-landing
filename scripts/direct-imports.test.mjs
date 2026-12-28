// Check literal package imports in JS and TS without running any site code.
// Astro templates, computed names and command-line tools need separate review.
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import { join } from 'node:path';
import { it } from 'node:test';
import { parse } from '@babel/parser';

const root = join(import.meta.dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');

function undeclared(source, file, manifest, paths = {}) {
  const declared = new Set([...Object.keys(manifest.dependencies ?? {}), ...Object.keys(manifest.devDependencies ?? {})]);
  const aliases = [...Object.keys(paths), ...Object.keys(manifest.imports ?? {})];
  const missing = new Set();

  function check(literal, typeOnly = false) {
    if (literal?.type !== 'StringLiteral') return;
    const spec = literal.value.split('?')[0];
    if (/^(?:\.|\/|astro:|virtual:)/.test(spec) || isBuiltin(spec)) return;
    if (aliases.some((pattern) => pattern === spec || (pattern.endsWith('*') && spec.startsWith(pattern.slice(0, -1))))) return;
    const name = spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/');
    if (declared.has(name)) return;
    if (typeOnly && declared.has('@types/' + name.replace(/^@/, '').replace('/', '__'))) return;
    missing.add(name);
  }

  function visit(node) {
    if (!node?.type) return;
    if (['ImportDeclaration', 'ExportAllDeclaration', 'ExportNamedDeclaration'].includes(node.type)) {
      check(node.source, node.importKind === 'type' || node.exportKind === 'type');
    } else if (node.type === 'ImportExpression') check(node.source);
    else if (node.type === 'TSImportType') check(node.argument, true);
    else if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'require') {
      check(node.arguments[0]);
    }
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach(visit);
      else if (child?.type) visit(child);
    }
  }

  visit(parse(source, {
    sourceFilename: file,
    sourceType: 'unambiguous',
    createImportExpressions: true,
    plugins: ['typescript', ...(/\.[jt]sx$/.test(file) ? ['jsx'] : [])],
  }).program);
  return [...missing].sort();
}

it('checks literal package roots, including scoped subpaths and lazy imports', () => {
  const code = `
    import 'node:path';
    import 'fs/promises';
    import './helper.js';
    import 'astro:content';
    import 'known?raw';
    import type { T } from 'typed';
    import '@local/helper';
    import '#config';
    import 'missing';
    export * from '@scope/plugin/api';
    const p = import('lazy/subpath');
    require('required');
  `;
  assert.deepEqual(undeclared(code, 'sample.ts', {
    dependencies: { known: '1' }, devDependencies: { '@types/typed': '1' }, imports: { '#config': './config.js' },
  }, { '@local/*': ['./src/*'] }), ['@scope/plugin', 'lazy', 'missing', 'required']);
});

for (const [prefix, patterns] of [
  ['', ['*', 'scripts/**/*', 'src/**/*', 'test/**/*']],
  ['remotion/', ['remotion/*', 'remotion/src/**/*']],
]) {
  it(`declares JS and TS imports in ${prefix}package.json`, () => {
    const manifest = JSON.parse(read(prefix + 'package.json'));
    const { paths } = JSON.parse(read(prefix + 'tsconfig.json')).compilerOptions;
    const files = globSync(patterns, { cwd: root }).filter((f) => /\.(?:[cm]?[jt]s|[jt]sx)$/.test(f));
    assert.ok(files.length > 0);
    const problems = [];
    for (const file of files) {
      for (const name of undeclared(read(file), file, manifest, paths)) problems.push(`${file} imports ${name}`);
    }
    assert.deepEqual(problems, []);
  });
}
