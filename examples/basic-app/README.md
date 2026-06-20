# Basic App Example

`run-demo.js` models a local release smoke flow:

```text
install -> test
install -> pack
test + pack -> publishCheck
```

Run it with:

```bash
npm run demo
```

The expected output includes `wave 2 ready: test, pack` and `cycle proof: a -> b -> a`. It also writes local evidence files under `docs/` and `evidence/` for release review.
