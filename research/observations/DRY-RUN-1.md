# DRY-RUN-1 Apparatus Observation

**Date:** 2026-08-26  
**Model:** GPT-5.6 Sol  
**Purpose:** Apparatus validation only; not architectural evidence.

## Valid run matrix

| Task | Condition/variant | Hidden checks | Result |
|---|---|---:|---|
| T01 | A | 4/4 | Pass |
| T01 | B | 4/4 | Pass |
| T01 | C | 4/4 | Pass |
| T04 | A | 4/4 | Pass |
| T04 | B | 4/4 | Pass |
| T04 | C | 4/4 | Pass |
| T06 | A | 6/6 | Pass |
| T06 | B | 6/6 | Pass |
| T06 | C | 6/6 | Pass |
| T07 | C-clean | 5/5 | Pass |
| T07 | C-generated-stale | 5/5 | Pass |

All run records validate structurally and semantically. Each has a generated
evaluator packet, raw response, JSONL event stream, patch, build output, and
hidden-test output under ignored `.artifacts/runs/` storage.

## Apparatus findings

1. Nested agent workspaces allowed Vitest to discover controller configuration.
   The preflight was excluded and workspaces were moved outside the controller.
2. Codex JSONL contains command start/completion, file changes, messages, and
   token usage. Shell-based retrieval remains only partially observable, so
   trace completeness is conservatively recorded as `partial`.
3. Deterministic task materialization produces stable starting commit hashes.
4. T07-generated-stale fails C's architecture check before repair and passes
   only after metadata and notification behavior are made consistent.

## Remaining pilot gates

- Independent human maintainability/equivalence approval.
- Evaluator calibration on at least three non-study packets.
- Independent dual scoring of a calibration subset.
- Independent review of the hardened T06 behavioral/structural oracle.
- Pilot sample-size and run-budget decision.
