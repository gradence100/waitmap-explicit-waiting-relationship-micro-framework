# Concepts

waitmap uses one mental model: **a node waits for named predecessors**.

```text
install
  -> test
  -> pack
       -> publishCheck
```

A wait map is not a job queue and not a workflow DSL. It is a small object that answers:

- Which nodes exist?
- Which predecessor names must finish first?
- Which nodes can run in the same dependency wave?
- What trace should a maintainer read when something waits?

## Validation Before Execution

`validateWaitMap()` checks unknown dependencies and cycles before any node `run` function is called. That means a cycle such as `a -> b -> a` produces a `WaitMapCycleError` with `cyclePath: ['a', 'b', 'a']` instead of partially running a broken flow.

## Dependency Waves

`runWaitMap()` runs every ready node in the same wave. In the basic example, `test` and `pack` both wait for `install`, so they become ready together in wave 2.

## Trace As Evidence

The trace is intentionally plain text:

```text
wave 2 ready: test, pack
start test
complete test
```

That makes it useful as demo evidence, release proof, and issue reproduction material without requiring screenshots or a hosted dashboard.
