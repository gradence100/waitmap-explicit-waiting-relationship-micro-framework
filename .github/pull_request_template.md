## Summary

-

## Verification

- [ ] node --check src/index.js
- [ ] node --check examples/basic-app/run-demo.js
- [ ] node --check scripts/pack-smoke.js
- [ ] npm test
- [ ] npm run demo
- [ ] npm run pack:smoke

## Safety

- [ ] Keeps waitmap local-only.
- [ ] Does not add network calls, token reads, GitHub writes, package publishes, hidden shell execution, or global registries.
