# LLM-Optimized Software Architecture v4

LLM-Optimized Software Architecture is a language-agnostic architecture for software
maintained by humans and probabilistic software agents.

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
