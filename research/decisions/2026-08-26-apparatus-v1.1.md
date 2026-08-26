# Apparatus Decisions — 2026-08-26

## Raw completion evidence

Agents are not asked to produce the LLM-Optimized Software Architecture completion schema.
The runner preserves the raw response; normalized reports are evaluator-derived.

## Physical isolation

Agent workspaces are created under the operating-system temporary directory,
outside the experiment controller. Controller-private assets are never copied.
A private sentinel and treatment-label scan run before agent launch.

An initial non-study preflight nested the workspace under the controller. Vitest
discovered a parent controller configuration, proving the isolation defect. That
run (`4313edda-39e5-4d1d-8cb9-69e89d9a3211`) is excluded. All subsequent runs
used external temporary workspaces and showed no controller path leakage.

## Study partition

T01--T06 remain the main A/B/C study. T07 is a C robustness subexperiment;
A/B are descriptive references only.

## Reproducible starting states

The runner deterministically applies task mutations before making a fixed-date
Git commit. Repeated materialization of the same condition/task produces the
same starting commit. Opaque workspace identifiers remain ignored runtime data.
