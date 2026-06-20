# Benchmark Notes

waitmap is optimized for readability and adoption cost, not throughput. The first benchmark is intentionally qualitative: a maintainer should be able to paste a small object into an existing script and read the dependency trace in under five minutes.

Do not add micro-benchmarks until the API has real user feedback. Compare against ad-hoc sleeps, shell command chains, job queues, and workflow engines by setup cost, trace clarity, and failure-path evidence.
