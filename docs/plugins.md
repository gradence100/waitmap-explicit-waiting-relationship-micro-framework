# Plugin Story

waitmap plugins should extend the explicit wait-for graph without replacing it.

Good plugin shapes:

- Node factories, such as `nodeFromScript('test', { waitFor: ['install'] })`.
- Trace renderers, such as Markdown or JSON report output.
- Validators that add project-specific naming or dependency policy.

Bad plugin shapes:

- Hidden global registries that make waits implicit again.
- Network calls during validation.
- Shell execution inside the core runner.
- Retry, queue, or persistence layers that turn waitmap into a workflow engine.

## Compatibility Rule

A plugin should be removable. If a starter can no longer be represented as `{ nodes: { name: { waitFor: [] } } }`, the extension is too invasive for this micro-framework.
