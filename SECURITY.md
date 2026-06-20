# Security

waitmap is local-only. The core library validates in-memory JavaScript objects and runs caller-supplied node functions in the current process. It does not read tokens, call the network, open sockets, create GitHub resources, publish packages, or execute shell commands.

The demo command writes only deterministic proof files under `docs/` and `evidence/`. Report security issues with a minimal fixture and the exact local command that reproduced the behavior.
