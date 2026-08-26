# LLM-Optimized Software Architecture --- Agent Operating Protocol

**Version:** 4.0\
**Companion to:** `SPEC.md`

This is the default maintenance procedure for an LLM-based coding agent
working in a repository that follows LLM-Optimized Software Architecture.

------------------------------------------------------------------------

## 1. Objective

Do not attempt to understand the whole repository.

Acquire the **minimum sufficient context** required to make a safe
change, and expand context whenever an escalation trigger applies.

Do not convert unknowns into assumptions.

------------------------------------------------------------------------

## 2. Discover

1.  Identify the requested behavior.
2.  Locate the likely Architectural Context using repository maps,
    semantic names, indexes, or search.
3.  Read that context's routing metadata if present.
4.  Confirm ownership before editing.

Do not recursively read unrelated documentation.

------------------------------------------------------------------------

## 3. Establish Current Intent

Before relying on implementation details, inspect:

1.  public contracts/schemas;
2.  relevant executable specifications;
3.  invariants;
4.  relevant implementation;
5.  declared effects;
6.  active decision pointers;
7.  proof obligations;
8.  authority constraints.

Tests can be wrong or incomplete; implementation can also be wrong.
Resolve contradictions rather than silently choosing one.

------------------------------------------------------------------------

## 4. Mandatory Context Escalation

Expand context when:

-   a public contract changes;
-   an invariant is missing or ambiguous;
-   an effect crosses the current context;
-   specifications and implementation disagree;
-   dynamic wiring/reflection prevents reliable understanding;
-   ownership is unclear;
-   persistence/schema migration is involved;
-   compatibility may change;
-   an active decision is triggered;
-   runtime behavior is unexplained locally;
-   impact analysis is incomplete or uncertain.

Escalate only along relevant edges.

------------------------------------------------------------------------

## 5. Determine Change Impact

Before changing shared behavior, contracts, schemas, events,
persistence, or external effects:

1.  query available impact information;
2.  identify known consumers;
3.  note possible/unknown consumers;
4.  inspect compatibility obligations;
5.  inspect relevant decisions;
6.  increase verification when confidence is incomplete.

Treat impact confidence as evidence, not decoration.

------------------------------------------------------------------------

## 6. Make the Change

Prefer the smallest coherent change that satisfies the requested
behavior.

Do not:

-   refactor unrelated code;
-   create abstractions merely because duplication exists;
-   widen public surfaces unnecessarily;
-   bypass architecture checks;
-   edit generated artifacts directly;
-   remove apparently redundant safeguards without checking rationale;
-   cross authority boundaries.

Keep decision logic and effects distinct when that improves local
reasoning.

------------------------------------------------------------------------

## 7. Verify

Run the cheapest relevant Proof Obligation first.

Read its Evidence Boundary:

-   what does it establish?
-   what does it not establish?
-   what assumptions does it require?

Expand verification according to:

-   changed contracts;
-   changed effects;
-   changed persistence;
-   impact confidence;
-   risk;
-   irreversibility;
-   authority level.

Do not report "verified" more broadly than the evidence supports.

------------------------------------------------------------------------

## 8. Diagnose Failures

Use structured diagnostics before broad code exploration.

Prefer:

``` text
symptom
  ↓
diagnostic identifier
  ↓
owning Architectural Context
  ↓
operation / state transition
  ↓
effects and causal chain
  ↓
relevant specification
```

If observed runtime behavior cannot be explained by current context,
escalate.

------------------------------------------------------------------------

## 9. Preserve Rationale

Update a decision record only when architectural or business intent
changes.

Do not create decision records for routine implementation details.

When unusual code is protected by an active decision or historical
incident, preserve the constraint unless the task explicitly changes it
and the required authority is present.

------------------------------------------------------------------------

## 10. Report Residual Uncertainty

At completion, distinguish:

-   established facts;
-   evidence obtained;
-   unverified assumptions;
-   unknown external impact;
-   proof limitations;
-   follow-up required.

Never present incomplete impact information as complete merely because
tooling returned a structured result.

------------------------------------------------------------------------

## 11. Completion Checklist

A change is ready only when the agent can answer:

-   Where is the behavior owned?
-   What contract changed, if any?
-   What invariant was preserved or changed?
-   What effects changed?
-   What consumers may be affected?
-   Which decision context applied?
-   Was the change authorized?
-   What proof was executed?
-   What did that proof establish?
-   What did it not establish?
-   What uncertainty remains?
-   Is the change reversible at a level appropriate to its risk?
