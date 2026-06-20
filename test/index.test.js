import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import {
  WaitMapCycleError,
  createStarterConfig,
  createWaitMap,
  runWaitMap,
  validateWaitMap,
} from '../src/index.js';

const requiredEvidence = [
  'starter/README.md',
  'examples/basic-app/README.md',
  'docs/concepts.md',
  'docs/plugins.md',
  'fixtures/good-map.json',
  'fixtures/cycle-map.json',
  'fixtures/weak-map.json',
  'scripts/pack-smoke.js',
];

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

test('archetype evidence files exist', () => {
  for (const file of requiredEvidence) {
    assert.equal(existsSync(file), true, `${file} should exist`);
  }
});

test('README names archetype and first value', () => {
  const readme = readFileSync('README.md', 'utf8');
  assert.match(readme, /Project Archetype/);
  assert.match(readme, /5-line/);
  assert.match(readme, /cycle proof/);
  assert.match(readme, /missing config/);
  assert.match(readme, /ignoreDirs/);
  assert.match(readme, /Alternatives And Differentiation/);
});

test('starter config keeps framework identity', () => {
  assert.deepEqual(createStarterConfig('demo'), {
    framework: 'waitmap: Explicit waiting-relationship micro-framework',
    name: 'demo',
    plugins: [],
    examples: ['basic-app'],
  });
});

test('validates and runs dependency waves with readable trace', async () => {
  const waitMap = createWaitMap({
    name: 'build-flow',
    nodes: {
      install: { run: async () => 'installed' },
      test: { waitFor: ['install'], run: async () => 'tested' },
      pack: { waitFor: ['install'], run: async () => 'packed' },
      release: { waitFor: ['test', 'pack'], run: async () => 'released' },
    },
  });

  const validation = validateWaitMap(waitMap);
  assert.equal(validation.ok, true);
  assert.deepEqual(validation.trace, [
    'test blocked by install',
    'pack blocked by install',
    'release blocked by test',
    'release blocked by pack',
  ]);

  const result = await runWaitMap(waitMap);
  assert.deepEqual(Object.keys(result.results), ['install', 'test', 'pack', 'release']);
  assert.match(result.trace.join('\n'), /wave 1 ready: install/);
  assert.match(result.trace.join('\n'), /wave 2 ready: test, pack/);
  assert.match(result.trace.join('\n'), /wave 3 ready: release/);
});

test('runs the good fixture and keeps fixture output deterministic', async () => {
  const result = await runWaitMap(createWaitMap(readJson('fixtures/good-map.json')));
  assert.deepEqual(result.results, {
    install: 'dependencies ready',
    test: 'tests passed',
    pack: 'package packed',
    publishCheck: 'publish checks passed',
  });
  assert.match(result.trace.join('\n'), /wave 2 ready: test, pack/);
});

test('rejects cycles before execution', async () => {
  const waitMap = createWaitMap({
    nodes: {
      a: { waitFor: ['b'], run: async () => assert.fail('a should not run') },
      b: { waitFor: ['a'], run: async () => assert.fail('b should not run') },
    },
  });

  await assert.rejects(() => runWaitMap(waitMap), (error) => {
    assert.equal(error instanceof WaitMapCycleError, true);
    assert.deepEqual(error.cyclePath, ['a', 'b', 'a']);
    return true;
  });
});

test('cycle fixture returns readable cycle proof', async () => {
  await assert.rejects(() => runWaitMap(createWaitMap(readJson('fixtures/cycle-map.json'))), (error) => {
    assert.equal(error instanceof WaitMapCycleError, true);
    assert.equal(error.cyclePath.join(' -> '), 'a -> b -> a');
    return true;
  });
});

test('rejects unknown dependencies', () => {
  assert.throws(
    () => validateWaitMap(createWaitMap(readJson('fixtures/weak-map.json'))),
    /unknown node: install/
  );
});

test('rejects duplicate ids and accepts an empty map', async () => {
  assert.throws(
    () => createWaitMap({ nodes: [{ id: 'build' }, { id: 'build' }] }),
    /duplicate waitmap node: build/
  );
  const result = await runWaitMap(createWaitMap({ name: 'empty', nodes: {} }));
  assert.deepEqual(result.results, {});
  assert.deepEqual(result.trace, ['validate ok: 0 nodes']);
});

test('local demo proves trace and cycle fallback without network calls', () => {
  const output = execSync('npm run demo --silent', { encoding: 'utf8' });
  assert.match(output, /waitmap demo trace/);
  assert.match(output, /wave 2 ready: test, pack/);
  assert.match(output, /cycle proof: a -> b -> a/);
  assert.match(output, /PASS: waitmap unlocks dependencies/);

  const evidence = readJson('evidence/waitmap-demo.json');
  assert.equal(evidence.pass, true);
  assert.equal(evidence.network_calls, false);
  assert.equal(evidence.external_writes, false);
  assert.equal(existsSync('docs/demo-transcript.md'), true);
  assert.equal(existsSync('evidence/waitmap-demo.md'), true);
});
