# Contributing

Before opening a pull request, run:

```bash
node --check src/index.js
node --check examples/basic-app/run-demo.js
node --check scripts/pack-smoke.js
npm test
npm run demo
npm run pack:smoke
```

Changes to graph semantics must add or update a fixture in `fixtures/` and include a failure path when possible. Keep waitmap local-only: no network calls, token reads, GitHub writes, package publishes, hidden shell execution, or global registries.
