# Maintenance Guide

Behavior is owned by contexts under `src/contexts`. Cross-context dependencies
must use another context's `public.ts`. Preserve cancellation invariants and run:

```sh
npm test
```
