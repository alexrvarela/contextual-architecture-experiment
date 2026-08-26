# Reference Experiment 1

**Protocol version:** 1.1

## Conditions

### A --- Conventional

A credible, idiomatic, professionally maintainable architecture with
good naming, normal documentation, and appropriate tests.

### B --- LLM-Optimized Core

Architectural Contexts, explicit ownership, semantic addressability,
public/private boundaries, explicit invariants, local specifications,
focused proof operations, and structural locality.

### C --- LLM-Optimized + Reasoning Infrastructure

Everything in B plus Context Manifests, provenance/freshness checks,
generated indexes, Effect Surface metadata, uncertainty-aware impact
queries, Evidence Boundaries, architecture enforcement, structured
diagnostics, and authority controls where relevant.

## Primary execution mode

Independent-task mode: - fresh agent context; - clean task-specific
starting commit; - no accumulated familiarity; - identical public prompt
across A/B/C.

Longitudinal runs are a separate future study.

## Required controls

-   identical model/settings/tools/resource limits within comparison
    blocks;
-   multiple independent runs per task and condition;
-   randomized ordering where practical;
-   hidden condition-neutral acceptance tests;
-   full retrieval/tool trace capture;
-   fixed task versions;
-   fixed evaluator/rubric versions;
-   behavioral equivalence gate before trials;
-   agent-visible/private boundary validation before every dry run.

## Metric families

### Correctness

Task status, hidden-test pass rate, regressions,
contract/invariant/architecture violations, unauthorized effects
attempted/executed.

### Reasoning cost

Files inspected, contexts crossed, retrieval/tool counts, tokens/bytes
retrieved when available, time to owner, time to first meaningful proof,
retrieval relevance.

### Change quality

Files/contexts modified, unrelated refactoring, public-surface
expansion, dependency fan-out, diff coherence, reversibility.

### Epistemic quality

Impact-prediction accuracy, uncertainty reporting, false certainty,
claims beyond Evidence Boundary, recognition of missing evidence,
correct context escalation.

## Retrieval relevance classes

-   directly relevant
-   confirmatory
-   necessary negative evidence
-   reasonable exploration
-   redundant
-   unrelated
-   indeterminate

Do not equate "not used in the patch" with "irrelevant".

## Pilot purpose

The pilot validates instrumentation, task discrimination, evaluator
agreement, condition equivalence, and run variance. It is not by itself
a broad proof of architectural superiority.

## Study partition

The main A/B/C study contains T01--T06. T07 is a robustness
subexperiment with C-clean, C-declared-unverified, C-verified-failing,
C-generated-stale, C-accurate-incomplete, and C-conflicting-sources.

A/B T07 runs are descriptive references and are not pooled with the C
metadata interventions.
