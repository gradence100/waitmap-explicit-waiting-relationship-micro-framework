#!/usr/bin/env node
import { execFileSync } from 'node:child_process';

const raw = execFileSync('npm', ['pack', '--dry-run', '--json'], { encoding: 'utf8' });
const pack = JSON.parse(raw)[0];
const paths = new Set(pack.files.map((file) => file.path));
const required = [
  'README.md',
  'LICENSE',
  'SECURITY.md',
  'CONTRIBUTING.md',
  'CHANGELOG.md',
  'package.json',
  'src/index.js',
  'test/index.test.js',
  'fixtures/good-map.json',
  'fixtures/cycle-map.json',
  'fixtures/weak-map.json',
  'examples/basic-app/README.md',
  'examples/basic-app/run-demo.js',
  'starter/README.md',
  'docs/concepts.md',
  'docs/plugins.md',
  'docs/demo-transcript.md',
  'benchmark/README.md',
  'evidence/waitmap-demo.json',
  'evidence/waitmap-demo.md',
  '.github/workflows/ci.yml',
  '.github/ISSUE_TEMPLATE/bug_report.md',
  '.github/pull_request_template.md',
];
const missing = required.filter((item) => !paths.has(item));
if (missing.length) {
  console.error(`Package smoke failed; missing: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`Package smoke passed: ${pack.filename} includes ${required.length} required framework evidence files.`);
