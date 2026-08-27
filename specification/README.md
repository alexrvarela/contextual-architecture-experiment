# Contextual Architecture v4

Contextual Architecture is an **LLM-Optimized Software Architecture** designed
for change, correctness, and containment of failure.

It is deliberately optimized around the capabilities, limitations, context
economics, verification needs, and failure modes of LLM coding agents. Human
maintainability remains an important constraint and benefit, but is not the
defining optimization target.

Its optimization objective is **Minimum Uncertain Reasoning**:

> Make the right context easy to find, the valid solution space narrow,
> the wrong dependency hard to express, the intended behavior
> executable, the consequences visible, the proof explicit about its
> limits, the uncertainty visible, and the mistake reversible.

## Documents

-   `SPEC.md` --- normative architecture and vocabulary.
-   `AGENT-PROTOCOL.md` --- compact operating procedure for coding
    agents.
-   `ADOPTION.md` --- optional implementation, tooling, manifests,
    impact analysis, and metrics guidance.

For ordinary feature work, agents should start with `AGENT-PROTOCOL.md`
and project-local context metadata. Load `SPEC.md` when architectural
interpretation is required. Load `ADOPTION.md` when changing repository
architecture or tooling.
