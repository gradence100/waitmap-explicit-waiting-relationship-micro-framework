# waitmap: Explicit waiting-relationship micro-framework

waitmap is a zero-dependency JavaScript framework for developers who glue local scripts, async job handlers, or small agent workflows and need an explicit answer to one question: "what is waiting for what?"

It gives you a named wait-for graph, validates the graph before execution, runs dependency waves in order, and returns a readable trace that can be pasted into docs or release evidence.

## Target User And Pain

Target user: developers maintaining local release scripts, test/build pipelines, small agent handlers, or internal automation where a full workflow engine is too heavy.

Pain: ad-hoc sleeps, file flags, nested promises, and manual retry loops make dependency order implicit. When a step stalls, the maintainer has to infer which predecessor blocked it. waitmap makes that relationship visible before the first run.

## Project Archetype

Framework. The first value is a starter template plus examples gallery and extension story, not a dashboard, queue, or hosted orchestration service.

## Five-Line First Value

```js
import { createWaitMap, runWaitMap } from './src/index.js';
const map = createWaitMap({ nodes: { install: {}, test: { waitFor: ['install'] } } });
const result = await runWaitMap(map);
console.log(result.trace.join('\n'));
console.log(result.results.test);
```

Expected output includes the dependency wave and result:

```text
validate ok: 2 nodes
wave 1 ready: install
start install
complete install
wave 2 ready: test
start test
complete test
test
```

## Quickstart

```bash
npm install
npm run demo
```

Expected demo output:

```text
waitmap demo trace
- validate ok: 4 nodes
- wave 1 ready: install
- wave 2 ready: test, pack
- wave 3 ready: publishCheck
cycle proof: a -> b -> a
PASS: waitmap unlocks dependencies and rejects cycles before execution.
```

The demo writes deterministic local evidence only:

- `docs/demo-transcript.md` contains the console transcript.
- `evidence/waitmap-demo.json` is the JSON proof report.
- `evidence/waitmap-demo.md` summarizes the proof report.
- `fixtures/good-map.json`, `fixtures/cycle-map.json`, and `fixtures/weak-map.json` prove happy, cycle, and failure path coverage.

## API

```js
import {
  WaitMapCycleError,
  createStarterConfig,
  createWaitMap,
  runWaitMap,
  validateWaitMap
} from './src/index.js';
```

- `createWaitMap(definition)` accepts an object or array of nodes. Each node has an `id` and optional `waitFor` list.
- `validateWaitMap(waitMap)` rejects unknown dependencies and cycles before any node runs.
- `runWaitMap(waitMap)` executes ready nodes by wave and returns `{ name, results, trace }`.
- `createStarterConfig(name)` gives starter metadata for examples and plugin docs.
- `WaitMapCycleError` exposes `cyclePath` for readable cycle proof.

## Verification

```bash
node --check src/index.js
node --check examples/basic-app/run-demo.js
node --check scripts/pack-smoke.js
npm test
npm run demo
npm run pack:smoke
```

`npm test` covers fixtures, dependency waves, unknown dependency rejection, duplicate ids, empty maps, cycle proof, generated evidence, and the local demo command. `npm run pack:smoke` runs `npm pack --dry-run --json` and fails if source, fixtures, docs, evidence, examples, tests, license, security, contributing, changelog, or GitHub templates are missing from the package.

## Alternatives And Differentiation

| Alternative | What it is good at | What remains painful | waitmap difference |
| --- | --- | --- | --- |
| Ad-hoc `setTimeout` or polling loops | Fast one-off scripts | Hidden waits and fragile timing | Names every predecessor and prints the wait relationship. |
| `npm-run-all` / shell command chains | Simple command composition | Hard to inspect dynamic dependency graphs | Validates a graph object and returns structured results plus trace. |
| Job queues | Durable async work | Requires infrastructure and queue semantics | Runs in-process for local scripts with no service dependency. |
| Workflow engines | Rich orchestration | Heavy DSL and migration cost | Keeps the starter to a 5-line JavaScript object. |

Use waitmap when the problem is explicit local waiting, not distributed scheduling, retries, persistence, or long-running orchestration.

## Framework Shape

- Conceptual model: nodes wait for named predecessors.
- Starter path: copy `starter/README.md` and the 5-line example.
- Examples gallery: start with `examples/basic-app`, then add focused examples only when a new extension point is real.
- Extension story: plugins should add node factories or trace renderers without replacing the wait-for graph model.

## Config Boundary

waitmap does not discover config files or scan project directories. A missing config is simply an empty explicit definition such as `createWaitMap({ nodes: {} })`; it returns an empty result and a `validate ok: 0 nodes` trace. `ignoreDirs` is intentionally unsupported because waitmap never walks directories, so there are no implicit folders to ignore.

## Safety Boundary

waitmap does not call the network, read tokens, shell out, create repositories, open issues, create PRs, create releases, or publish packages. Demo evidence writes are limited to deterministic local files under this project.

## License

MIT. See `LICENSE`.
