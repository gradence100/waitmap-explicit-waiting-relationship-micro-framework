# waitmap: Explicit waiting-relationship micro-framework Spec

## Source Candidate

- Candidate: waitmap-explicit-waiting-relationship-micro-framework-01
- Decision: prototype
- Result count: 20
- Project archetype: framework

## Wedge

The smallest possible explicit waiting map. Users can adopt it inside an existing script without rewriting their entire stack.

## Target User

Developers who glue local scripts, async job handlers, or small agent workflows and need to know exactly which step is waiting on which predecessor before they introduce a full workflow engine.

## Pain

Most workflow libraries force users into heavy DSLs, full orchestrator installs, or opaque runner state just to declare who must wait for whom. Teams often rewrite trivial ordering logic with ad-hoc sleep, file flagging, or retry loops that break silently.

## Quality Evidence From Candidate Work

- The wait-for graph model is memorable enough for a 5-line first example.
- The project must prove value locally before any GitHub/package write.
- The framework must stay narrower than job queues, workflow engines, and process managers.
- High-star framework patterns require a clear conceptual model, starter path, examples gallery, extension story, tests, governance, and visible failure proof.

## Blockers Resolved By This Implementation

- Replace future-tense scaffold copy with a concrete 5-line example and expected output.
- Add a running demo that prints dependency waves and cycle proof.
- Add fixtures for good, cyclic, and weak maps.
- Add deterministic evidence artifacts and package smoke checks.
- Document safety boundaries and direct alternatives.

## Archetype Quality Bar

- First value: a starter template plus examples gallery and extension story.
- Core files: `src/index.js`, `starter/README.md`, `examples/basic-app/README.md`, `docs/concepts.md`, `docs/plugins.md`, `test/index.test.js`.
- Evidence files: `fixtures/good-map.json`, `fixtures/cycle-map.json`, `fixtures/weak-map.json`, `docs/demo-transcript.md`, `evidence/waitmap-demo.json`, `evidence/waitmap-demo.md`.
- Quality questions: Is the conceptual model memorable? Can a starter grow into extensions without rewriting?

## Acceptance

- `src/index.js` exports `createWaitMap`, `runWaitMap`, `validateWaitMap`, `createStarterConfig`, and `WaitMapCycleError`.
- A wait map contains named nodes with optional `waitFor` dependencies and `run` functions. Dependencies must reference existing nodes.
- Validation rejects cycles before execution and returns deterministic readable error details that name the cycle path.
- Validation rejects unknown dependencies and duplicate node ids before execution.
- Execution is dependency driven: all ready nodes in the same wave can run after their dependencies complete, and the trace must show `ready`, `start`, and `complete` events in a user-readable form.
- The demo prints a concrete trace for a small install/test/pack/publish-check flow and a cycle-validation failure.
- The demo may deterministically overwrite only `docs/demo-transcript.md`, `evidence/waitmap-demo.json`, and `evidence/waitmap-demo.md`; it must not read tokens, call the network, create GitHub resources, publish packages, or write outside the project directory.
- waitmap has no file-config discovery and no directory scanner. A missing config is represented by an empty explicit definition, and `ignoreDirs` is intentionally unsupported because the framework never walks directories.
- README includes target user, pain, 5-line usage, expected output, cycle proof, verification commands, direct alternatives, safety boundary, and MIT license decision.
- Package smoke proves the public package shape includes source, docs, examples, fixtures, evidence, tests, governance, and CI entrypoints.
- Runs `node --check src/index.js`, `node --check examples/basic-app/run-demo.js`, `node --check scripts/pack-smoke.js`, `npm test`, `npm run demo`, and `npm run pack:smoke` without network calls.
