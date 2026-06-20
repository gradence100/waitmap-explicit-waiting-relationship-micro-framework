# waitmap Starter

Copy this when a script has two or more local steps and the order is getting hard to explain.

```js
import { createWaitMap, runWaitMap } from '../src/index.js';

const map = createWaitMap({
  nodes: {
    install: {},
    test: { waitFor: ['install'] },
    pack: { waitFor: ['install'] }
  }
});

console.log((await runWaitMap(map)).trace.join('\n'));
```

Start with named nodes. Add plugins only after the trace is clear without them.
