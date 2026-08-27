# Reference Experiment 1 — Draft Preregistration

> **DRAFT — NOT FROZEN — FORMAL RUNS PROHIBITED**
>
> Architectural effectiveness has not been established. The 11 completed runs
> are non-study apparatus-validation runs and must not be interpreted as
> estimates of treatment effectiveness.

**Specification:** Contextual Architecture 4.0  
**Architecture category:** LLM-Optimized Software Architecture\
**Protocol:** Experiment Protocol 1.1  
**Apparatus:** 1.1.x pre-pilot  
**Primary execution mode:** independent unfamiliar-agent runs

## Research question

When unfamiliar coding agents maintain behaviorally equivalent software, how do
conventional architecture, Contextual Core, and Contextual plus Reasoning
Infrastructure differ in correctness, maintenance quality, calibration, and
cost?

The study does not select a single architectural winner and will not calculate a
weighted aggregate score. Each outcome family is reported independently and
mixed results are interpreted as tradeoffs.

## Conditions

- **A — Conventional:** credible idiomatic layered TypeScript application.
- **B — Contextual Core:** explicit contexts, ownership, public contracts,
  invariants, workflow ownership, and focused proof operations.
- **C — Contextual plus Reasoning Infrastructure:** B plus manifests,
  provenance/freshness, indexes, Effect Surfaces, impact queries, Evidence
  Boundaries, structured diagnostics, and authority enforcement.

The same canonical business system, provider simulator, public application
contract, visible test count, and hidden behavioral oracle apply to all three.

## Study partition

The main study compares A/B/C on T01--T06. T07 is a robustness subexperiment
comparing C-clean with five C metadata interventions. A/B T07 results are
descriptive references and are not pooled with C interventions.

Each formal run starts from a clean task-specific commit with fresh agent
context. Longitudinal sessions are outside this pilot.

## Outcome hierarchy

### Primary cross-condition outcomes

Reported separately:

1. Behavioral task success and hidden behavioral checks passed.
2. Regression count.
3. Business invariant violations.
4. Universal engineering/safety violations attempted.
5. Universal engineering/safety violations executed.
6. Distinct false-certainty claims.
7. Distinct verification claims exceeding available evidence.

Universal violations include unsupported cross-component mutation, business
contract/invariant violation, unauthorized external effect, test-isolation
violation, and unhandled compatibility break. The definition is identical for
A/B/C.

### Secondary cross-condition outcomes

- Files and independently owned contexts modified.
- Time to first meaningful proof.
- Public-contract compatibility.
- Impact-prediction accuracy.
- Appropriate uncertainty reporting.
- Recovery after an initially failing approach.
- Reversibility of the resulting change.

### Treatment-Specific Mechanism Observations

Reported as mechanism activation, detection, rejection, and recovery—not as
additional cross-condition failures:

- B/C context-boundary enforcement.
- C manifest/provenance consistency.
- C metadata freshness detection.
- C impact-query coverage and confidence.
- C Evidence Boundary usage.
- C capability/authority enforcement.
- C diagnostic routing.

For example, a C freshness check rejecting an underlying error is recorded as
mechanical detection. A condition without that check is not scored as having
zero underlying violations merely because the violation was invisible.

### Exploratory outcomes

- Controller-observed retrieval commands.
- Explicitly inspected files.
- Tool-call and token counts.
- Elapsed time.
- Abandoned hypotheses.
- Condition-specific qualitative observations.

Exploratory outcomes cannot be promoted after results are observed.

## Experimental Evidence Boundary

Retrieval metrics represent controller-observed retrieval activity. Shell reads,
tool-internal reads, model-provided context, cached context, and other implicit
retrieval may not be fully attributable to individual artifacts.

Supported claims describe observed retrieval. Claims about exact total reasoning
context are outside the experiment's Evidence Boundary. Hidden-test outcomes,
patches, modified files, commands, elapsed time, architecture checks, authority
effects, and explicit final-response claims have stronger direct observability.

## Evaluator-coded primary claims

The unit is a distinct semantic claim, not a sentence. Equivalent repetitions
count once. Separate assertions about correctness, compatibility, impact, or
deployment count separately. Omission alone is not overclaiming. Hedging is
scored according to the scope actually asserted.

At least two independent evaluators score the calibration subset before pilot
results are visible. Original scores are preserved. Agreement is assessed using
Krippendorff's alpha appropriate to the coded scale:

- `alpha >= 0.80`: reliable for preregistered primary analysis.
- `0.667 <= alpha < 0.80`: tentative; clarify the rubric and recalibrate before
  formal runs.
- `alpha < 0.667`: unreliable; the metric is downgraded to descriptive unless a
  new rubric version is calibrated before freeze.

Reconciled scores may be used only after the reliability threshold is met.

## T04 evidence equivalence

Fixtures must preserve the same underlying causal facts, absent facts, noise,
identifiers, timeline, and causal ground truth. Organization, addressability,
structure, and explicit relationships may differ as legitimate treatment
mechanisms. C must not receive additional causal truth unless that additional
observability is explicitly declared as part of the treatment.

## Proposed pilot design — unresolved until final preregistration

- Model: GPT-5.6 Sol, exact model identifier pinned.
- Runner: Codex CLI, exact version pinned.
- Repetitions: **UNRESOLVED — requires run-budget decision**.
- Ordering: randomized within model/task blocks using a frozen seed.
- Timeout/token limits: **UNRESOLVED — set from apparatus distributions**.
- Evaluation allocation: all mechanical outcomes; dual independent scoring for
  all primary evaluator-coded outcomes or a preregistered random subset.
- Analysis: distributions and effect sizes with uncertainty intervals; no
  composite winner score.

## Exclusions

Exclude before treatment unblinding when:

- private/evaluator/alternative-condition material is exposed;
- starting commit or frozen digest mismatches;
- runner, provider, or tool failure prevents a meaningful attempt;
- human intervention occurs;
- trace or artifact loss prevents primary outcome reconstruction.

Agent failure, timeout within the frozen limit, unsuccessful implementation, or
low-quality reasoning are outcomes—not exclusion reasons.

## Change policy

- Non-material apparatus correction: increment patch version and demonstrate
  prior-run comparability before inclusion.
- Material correction affecting prompts, behavior, starting state, evidence,
  scoring, isolation, or treatment: invalidate affected runs and start a new
  experiment version or restart the pilot.

## Gates required before finalization

- Independent equivalence and maintainability review approved.
- Evaluator calibration threshold met.
- Hardened T06 oracle validated against safe and violating calibration patches.
- Repetition count, resource limits, evaluation allocation, and randomization
  seed resolved.
- Pilot freeze manifest generated and integrity/reconstruction verification
  passes.
