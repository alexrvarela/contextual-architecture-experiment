# Contextual Architecture --- Reference Experiment 1

**Protocol version:** 1.1\
**Specification under test:** Contextual Architecture 4.0 (frozen)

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
