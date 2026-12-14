# Intermittent bugs and performance regressions

Branches of [SKILL.md](../SKILL.md): the phases still apply, with these changes.

## Intermittent bugs (Phase 1)

The goal is not a clean repro but a **higher reproduction rate**. Loop the trigger 100×, parallelise, add stress, narrow timing windows, inject sleeps. A 50%-flake bug is debuggable; 1% is not, so keep raising the rate until it's debuggable.

## Performance regressions (Phase 4)

For performance regressions, logs are usually wrong. Instead: establish a baseline measurement (timing harness, `performance.now()`, profiler, query plan), then bisect. Measure first, fix second.
