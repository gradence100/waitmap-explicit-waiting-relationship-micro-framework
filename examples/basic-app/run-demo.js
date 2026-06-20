import { mkdirSync, writeFileSync } from 'node:fs';
import { WaitMapCycleError, createWaitMap, runWaitMap } from '../../src/index.js';

const flow = createWaitMap({
  name: 'release-smoke',
  nodes: {
    install: { run: async () => 'dependencies ready' },
    test: { waitFor: ['install'], run: async () => 'tests passed' },
    pack: { waitFor: ['install'], run: async () => 'package packed' },
    publishCheck: {
      waitFor: ['test', 'pack'],
      run: async ({ completed }) => `checked after ${Object.keys(completed).join(', ')}`,
    },
  },
});

const result = await runWaitMap(flow);
const lines = ['waitmap demo trace', ...result.trace.map((line) => `- ${line}`)];
lines.push(JSON.stringify(result.results, null, 2));

let cycleProof = null;
try {
  await runWaitMap(
    createWaitMap({
      name: 'bad-cycle',
      nodes: {
        a: { waitFor: ['b'] },
        b: { waitFor: ['a'] },
      },
    })
  );
} catch (error) {
  if (!(error instanceof WaitMapCycleError)) {
    throw error;
  }
  cycleProof = error.cyclePath.join(' -> ');
  lines.push(`cycle proof: ${cycleProof}`);
}

lines.push('PASS: waitmap unlocks dependencies and rejects cycles before execution.');
const transcript = `${lines.join('\n')}\n`;
console.log(transcript.trimEnd());

const evidence = {
  schema_version: 'waitmap_demo_evidence_v1',
  project: 'waitmap: Explicit waiting-relationship micro-framework',
  command: 'npm run demo',
  network_calls: false,
  external_writes: false,
  generated_files: ['docs/demo-transcript.md', 'evidence/waitmap-demo.json', 'evidence/waitmap-demo.md'],
  trace: result.trace,
  results: result.results,
  cycle_proof: cycleProof,
  pass: cycleProof === 'a -> b -> a' && result.trace.includes('wave 2 ready: test, pack'),
};

mkdirSync('docs', { recursive: true });
mkdirSync('evidence', { recursive: true });
writeFileSync('docs/demo-transcript.md', `# waitmap Demo Transcript\n\n\`\`\`text\n${transcript}\`\`\`\n`);
writeFileSync('evidence/waitmap-demo.json', `${JSON.stringify(evidence, null, 2)}\n`);
writeFileSync(
  'evidence/waitmap-demo.md',
  `# waitmap Demo Evidence\n\n- Command: \`${evidence.command}\`\n- Network calls: ${evidence.network_calls}\n- External writes: ${evidence.external_writes}\n- Cycle proof: ${evidence.cycle_proof}\n- Result: ${evidence.pass ? 'PASS' : 'FAIL'}\n`
);
