# Contextual Architecture --- Reference Experiment 1

**Protocol version:** 1.1\
**Specification under test:** Contextual Architecture 4.0 (frozen)

Contextual Architecture is an **LLM-Optimized Software Architecture**
designed for change, correctness, and containment of failure. It is deliberately
optimized around the capabilities, limitations, context economics, verification
needs, and failure modes of LLM coding agents. Human maintainability remains an
important constraint and benefit, but is not the defining optimization target.

## Visibility rule

Only the selected public task prompt and normal repository content may
be exposed to a tested coding agent.

Never expose: - `research/private/` - hidden tests - evaluator rubrics -
hypotheses - condition mappings - previous results - alternative
implementations - scoring criteria

The agent may receive ordinary repository instructions appropriate to
its condition.

## Package layout

``` text
specification/       Frozen Contextual Architecture v4
research/
  public/tasks/      Agent-visible prompts only
  private/           Oracles, fixtures, rubrics, hidden assets
  schemas/           Strict run and trace schemas
  evaluators/        Calibration and scoring procedure
  equivalence/       A/B/C equivalence gate
  dry-runs/          Apparatus validation
  observations/
  results/
  proposed-amendments/
  decisions/
```

Do not change v4 during the study. Record proposed changes separately.

## Current status

- Architecture v4: frozen.
- Apparatus dry runs: complete; not treatment evidence.
- Draft preregistration: present, not frozen.
- T06 behavioral/structural oracle: mechanically calibrated.
- Independent equivalence review: pending.
- Independent evaluator calibration: pending.
- Formal pilot: prohibited.

Useful commands:

``` text
npm run check
npm run workspace -- A|B|C <destination> <task> [variant]
npm run freeze:draft
npm run freeze:verify -- research/freeze/pilot-freeze.draft.json
```
