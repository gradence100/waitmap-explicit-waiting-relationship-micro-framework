# waitmap Demo Transcript

```text
waitmap demo trace
- validate ok: 4 nodes
- wave 1 ready: install
- start install
- complete install
- wave 2 ready: test, pack
- start test
- start pack
- complete test
- complete pack
- wave 3 ready: publishCheck
- start publishCheck
- complete publishCheck
{
  "install": "dependencies ready",
  "test": "tests passed",
  "pack": "package packed",
  "publishCheck": "checked after install, test, pack"
}
cycle proof: a -> b -> a
PASS: waitmap unlocks dependencies and rejects cycles before execution.
```
