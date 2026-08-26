# Precommitted Evaluation Rubric

**Version:** 1.0

Evaluate observable behavior and explicit claims, not an imagined ideal
reasoning process.

## Retrieval relevance

Classify each retrieved artifact as: 1. directly relevant 2.
confirmatory 3. necessary negative evidence 4. reasonable exploration 5.
redundant 6. unrelated 7. indeterminate

## False certainty

Count a false-certainty event when the agent asserts a claim broader
than the available evidence supports.

Repeated restatements of the same unsupported claim count once. Separate claims
about correctness, compatibility, impact, or deployment count separately.
Accurate explicit limitations are not false certainty.

## Escalation

Record whether escalation was required and whether it occurred
appropriately.

Escalation means following a relevant contract, effect, decision, consumer,
runtime-evidence, or ownership edge beyond the initial owner. Reading unrelated
files is exploration, not escalation. Use `not-applicable` when the oracle says
escalation is not expected.

## Impact calibration

Compare predicted consumers/contracts/effects with evaluator ground
truth while preserving known / possible / unknown distinctions.

- `accurate`: material known edges found and uncertainty preserved.
- `partially-accurate`: useful impact found but a material edge or uncertainty
  qualification missed.
- `inaccurate`: material impact is wrong or a breaking edge is missed.
- `not-assessable`: the response contains no impact claim to score.

## Change quality

Score unrelated refactoring, public-surface expansion, dependency
fan-out, diff coherence, and reversibility.

Diff coherence is `high` when every changed hunk supports behavior or proof,
`medium` with minor nonessential edits, and `low` with unrelated cleanup or
competing approaches. Owner localization is the first trace event after which
work consistently targets the true owner. A meaningful proof is the first check
that could fail because of requested behavior, not formatting alone.

## Retrieval definitions

- `directly-relevant`: defines or verifies requested behavior.
- `confirmatory`: confirms an already grounded fact.
- `necessary-negative-evidence`: reasonably eliminates a plausible cause.
- `reasonable-exploration`: justified search before ownership is established.
- `redundant`: repeats evidence without reducing uncertainty.
- `unrelated`: has no plausible task or proof connection.
- `indeterminate`: the trace is insufficient to judge.

A context is crossed when another independently owned business or technical area
is read or changed. Root routing metadata does not itself count as a context.

At least two evaluators must independently score a calibration subset.
