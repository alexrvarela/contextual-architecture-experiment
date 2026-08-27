# Contextual Architecture

> **An LLM-Optimized Software Architecture designed for change, correctness,
> and containment of failure.**

**Version:** 4.0\
**Status:** Core specification\
**Audience:** Humans, coding agents, reviewers, automation, and
architecture tooling

------------------------------------------------------------------------

## Nomenclature

-   **Category:** LLM-Optimized Software Architecture
-   **Architecture:** Contextual Architecture
-   **Primary objective:** Optimize for change, correctness, and containment
    of failure
-   **Primary maintainer model:** LLM coding agents, with humans supervising
    and collaborating

Contextual Architecture is deliberately optimized around the capabilities,
limitations, context economics, verification needs, and failure modes of LLM
coding agents. Human maintainability remains an important constraint and
benefit, but is not the defining optimization target.

------------------------------------------------------------------------

## 1. Purpose

Contextual Architecture optimizes software for **Minimum Uncertain
Reasoning**.

Its governing objective is:

> **Reduce the uncertain reasoning required to make a safe change, while
> making incorrect changes easy to reject, contain, diagnose, and
> reverse.**

The goal is not to help an agent understand more code. The goal is to
make it need **less understanding to change the system safely**.

Contextual Architecture is language-, framework-, deployment-, and
programming-paradigm agnostic. It does not prescribe object orientation,
functional programming, services, modules, vertical slices,
microservices, monoliths, or a particular directory structure.

------------------------------------------------------------------------

## 2. Normative Language

The terms **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT**, and
**MAY** express requirement strength.

-   **MUST / MUST NOT** --- required for conformance unless a documented
    exception exists.
-   **SHOULD / SHOULD NOT** --- strong default; deviation requires a
    reason.
-   **MAY** --- optional mechanism.

Contextual Architecture itself MUST NOT become ceremony. A mechanism
that does not reduce uncertainty, risk, or verification cost SHOULD NOT
be introduced merely for conformance.

------------------------------------------------------------------------

## 3. Prime Directive: Minimum Uncertain Reasoning

When choosing between designs, prefer the one that leaves less important
uncertainty for the maintainer to reconstruct.

A system SHOULD expose, constrain, compute, or verify information that
would otherwise require an agent to infer it.

> **Do not make an agent infer what the system can declare, search what
> the system can index, remember what the system can enforce, simulate
> what the system can execute, or guess what the system can observe.**

Context size alone is not the target. A small context full of ambiguity
can be worse than a larger context with high signal.

The target is **minimum sufficient, high-confidence context**.

------------------------------------------------------------------------

## 4. Mechanical Reasoning Offload

Deterministic machinery SHOULD perform deterministic work.

Prefer:

-   schemas over prose descriptions of data shape;
-   dependency rules over remembered layering conventions;
-   generated indexes over manual file inventories;
-   invariant checks over instructions to "be careful";
-   compatibility checks over assumptions about consumers;
-   executable specifications over behavioral prose alone;
-   structured diagnostics over log archaeology;
-   impact analysis over manual repository-wide searching.

Critical correctness MUST NOT depend solely on an agent remembering
instructions that can be enforced mechanically.

------------------------------------------------------------------------

## 5. Architectural Context

The durable structural unit is an **Architectural Context**.

An Architectural Context is a cohesive ownership boundary containing
behavior, contracts, state, effects, verification, and intent that
normally evolve together.

An Architectural Context SHOULD have:

-   a clear purpose;
-   explicit ownership;
-   a small public surface;
-   explicit dependencies;
-   explicit effects;
-   discoverable invariants;
-   local proof obligations;
-   a reproducible verification path;
-   decision pointers when historical rationale constrains future
    changes.

An Architectural Context MAY be implemented by a package, module,
directory, component, subsystem, service, library, process, or another
language-appropriate mechanism.

The architecture does not equate a context with a file or class.

------------------------------------------------------------------------

## 6. Reasoning Boundary

A **Reasoning Boundary** is the set of information that must be
understood together to make a particular decision safely.

Good architecture makes Reasoning Boundaries small and coherent.

An Architectural Context SHOULD usually permit local changes without
requiring understanding of unrelated contexts.

The size of a Reasoning Boundary is not measured by file count alone. It
includes:

-   contracts crossed;
-   dependencies traversed;
-   state that must be simulated;
-   effects that must be considered;
-   decisions that must be retrieved;
-   compatibility obligations;
-   external assumptions;
-   unresolved dynamic behavior.

------------------------------------------------------------------------

## 7. Change Boundary

A **Change Boundary** is the smallest coherent region that must be
modified for a task.

Things that frequently change together SHOULD normally be close in
ownership and structure.

A small behavioral change that routinely requires unrelated contexts to
change is an architectural warning signal.

Prefer **Separation of Change** over separation by technical category
when the latter scatters a single behavior across the repository.

------------------------------------------------------------------------

## 8. Semantic Addressability

Important behavior MUST be easy to locate.

Names and locations are part of the retrieval architecture.

Prefer names that encode domain intent and distinguish one behavior from
another. Avoid generic names such as `manager`, `processor`, `common`,
`helper`, or `utils` when a more specific semantic name exists.

An unfamiliar maintainer SHOULD be able to predict where a behavior,
contract, specification, or diagnostic belongs without first
understanding its implementation.

Terminology SHOULD remain consistent across code, contracts, tests,
events, diagnostics, manifests, and decisions.

------------------------------------------------------------------------

## 9. Context Signal Density

Retrieved context SHOULD maximize useful reasoning information and
minimize scaffolding unrelated to the task.

Architectural mechanisms that add indirection MUST justify their context
cost.

Abstractions are valuable when they:

-   protect a volatility boundary;
-   encode a stable contract;
-   isolate effects;
-   eliminate duplicated policy or invariants;
-   reduce total reasoning complexity.

They are not valuable merely because abstraction is conventional.

Small duplicated syntax MAY be preferable to coupling independent
contexts. Duplicated policy or invariants SHOULD be treated much more
cautiously.

------------------------------------------------------------------------

## 10. Deterministic Contracts

Boundaries SHOULD be explicit, narrow, machine-verifiable, and
semantically meaningful.

Where practical, a public operation SHOULD make visible:

-   accepted input;
-   returned output;
-   possible domain failures;
-   compatibility guarantees;
-   relevant effects.

Machine-readable schemas or type systems SHOULD be used where they
materially reduce ambiguity.

Public surfaces SHOULD be substantially smaller and more stable than
their implementations.

One Architectural Context MUST NOT depend on another context's private
implementation except through an explicit, documented exception.

------------------------------------------------------------------------

## 11. Explicit State and Invariants

Important state transitions SHOULD be explicit.

Invalid states SHOULD be difficult or impossible to represent when the
language and domain make that practical.

Critical invariants SHOULD migrate from prose toward executable
artifacts:

1.  schema/type constraints;
2.  constructors or transition rules;
3.  runtime checks;
4.  property/invariant specifications;
5.  example specifications;
6.  architecture checks.

Documentation MAY explain an invariant, but SHOULD NOT be its only
protection.

For high-risk behavior, encode the **shape of correct behavior**, not
only examples of it.

------------------------------------------------------------------------

## 12. Decision--Effect Separation

When practical, separate **deciding what should happen** from
**performing external effects**.

Preferred conceptual flow:

``` text
input
  ↓
validate
  ↓
decide
  ↓
describe effects
  ↓
execute effects at explicit boundary
```

This is not a requirement for pure functional architecture. It is a
technique for reducing mixed reasoning about policy, mutation, I/O,
retries, and failure.

High-consequence business logic SHOULD make effect execution obvious.

------------------------------------------------------------------------

## 13. Effect Surface

An Architectural Context SHOULD expose an **Effect Surface** describing
what executing it can affect.

Relevant effect categories include:

-   state read;
-   state written;
-   events/messages emitted;
-   external systems called;
-   filesystem/process interaction;
-   time/randomness;
-   credentials or privileged capabilities used.

Effects SHOULD be mechanically derived or verified whenever practical.

Hidden side effects, ambient state, implicit transactions, runtime
scanning, reflection-heavy wiring, and global mutable state increase
uncertain reasoning and SHOULD be minimized or made explicitly
discoverable.

------------------------------------------------------------------------

## 14. Progressive Context Acquisition

Agents SHOULD acquire context progressively rather than preload the
repository.

Recommended progression:

1.  repository/context map;
2.  Architectural Context metadata;
3.  public contracts and schemas;
4.  relevant executable specifications;
5.  relevant implementation;
6.  active Decision Context when triggered;
7.  historical evidence only when necessary.

Agents MUST NOT recursively read all documentation merely because it is
related.

### Mandatory escalation triggers

Context MUST expand when any of the following occurs:

-   a public contract changes;
-   an invariant cannot be established;
-   an effect crosses the current Architectural Context;
-   specifications contradict the apparent implementation;
-   dynamic wiring prevents reliable static understanding;
-   ownership is ambiguous;
-   persistence or schema migration is involved;
-   compatibility guarantees may change;
-   an active decision record declares the change relevant;
-   runtime behavior cannot be explained by current context;
-   change-impact analysis reports incomplete or materially uncertain
    coverage.

Progressive acquisition means **minimum sufficient context**, not
premature stopping.

------------------------------------------------------------------------

## 15. Architectural Knowledge Model

Architectural knowledge has four classes.

### Fact --- "What is?"

Facts SHOULD be derived when possible.

Examples: dependencies, symbols, known consumers, schemas, test
relationships, effect edges.

### Intent --- "What must be?"

Intent is declared by maintainers.

Examples: ownership, allowed dependency directions, business invariants,
compatibility promises, authority constraints.

Declared intent SHOULD be mechanically verified whenever practical.

### Evidence --- "Does it hold?"

Evidence is executable or observable.

Examples: tests, property checks, architecture checks, contract checks,
traces, runtime assertions.

### History --- "Why?"

History explains rationale.

Examples: decision records, incidents, migrations, superseded
constraints, prior designs.

History SHOULD be deferred context. Its existence SHOULD be cheap to
discover without forcing every agent to read it.

------------------------------------------------------------------------

## 16. Context Metadata and Provenance

Projects MAY use a machine-readable **Context Manifest** or equivalent
routing artifact.

No particular filename or format is required.

High-authority context metadata MUST expose or have determinable
provenance.

Use three provenance classes:

-   **derived** --- generated from authoritative implementation or
    tooling;
-   **declared** --- human-authored intent that cannot be reliably
    derived;
-   **verified** --- declared information whose relationship to
    implementation is mechanically checked.

Rules:

1.  Facts that can be reliably derived SHOULD NOT be manually
    duplicated.
2.  Declared information SHOULD identify verification where practical.
3.  Mechanically verifiable declarations SHOULD fail automated checks
    when false.
4.  A manifest MUST NOT become a manually maintained inventory of the
    repository.
5.  Generated metadata SHOULD identify its source and generation
    mechanism.

Example:

``` yaml
dependencies:
  value: [payments.public]
  provenance: derived

invariants:
  - rule: shipped orders cannot be cancelled
    provenance: declared
    verified_by: [cancellation_invariants]

effects:
  value:
    writes: [Order]
    emits: [OrderCancelled]
  provenance: verified
```

------------------------------------------------------------------------

## 17. Decision Context

Architectural and business rationale SHOULD be addressable but not
loaded by default.

A decision record SHOULD state, as appropriate:

-   status;
-   decision;
-   reason;
-   constraints created;
-   affected contexts/contracts;
-   when the decision must be read;
-   when it should be reconsidered;
-   what supersedes it.

Decision lifecycle SHOULD distinguish at least active and superseded
decisions.

Agents MUST inspect relevant active decisions when a change crosses
their declared trigger conditions.

Do not force agents to reconstruct durable rationale from commit
history, old tickets, or conversations when that rationale materially
constrains future work.

> **Preserve rationale, not archaeology.**

------------------------------------------------------------------------

## 18. Executable Specifications

Tests are architectural context.

Behavioral specifications SHOULD be close enough to the behavior that an
agent can discover them predictably.

Use the appropriate mix of:

-   example specifications;
-   invariant/property specifications;
-   contract specifications;
-   architecture specifications;
-   integration/system specifications.

For high-risk behavior, property or invariant specifications SHOULD
complement examples where practical.

Tests SHOULD describe externally meaningful behavior rather than
implementation trivia.

------------------------------------------------------------------------

## 19. Proof Obligations

A **Proof Obligation** is the evidence required before a change may be
considered sufficiently verified.

Every significant Architectural Context SHOULD expose a default,
reproducible verification operation.

A Proof Obligation SHOULD state:

-   how to execute it;
-   what it establishes;
-   what it does **not** establish;
-   prerequisites or assumptions;
-   evidence produced.

Example:

``` yaml
proof:
  command: check order-cancellation

  establishes:
    - cancellation invariants
    - public contract compatibility
    - allowed dependency directions

  does_not_establish:
    - production provider behavior
    - rollback after partial external delivery

  requires:
    - generated contracts are current
```

Passing a proof operation MUST NOT be interpreted as evidence outside
its **Evidence Boundary**.

Verification SHOULD proceed from cheap/local to broad/expensive
according to change risk and blast radius.

------------------------------------------------------------------------

## 20. Reproducible Verification

Verification environments SHOULD be deterministic and
machine-constructible wherever practical.

Avoid undocumented requirements such as developer-specific state,
manually seeded dependencies, hidden environment variables, or
execution-order dependence.

Generated artifacts SHOULD identify:

-   authoritative source;
-   generation command/process;
-   whether direct editing is allowed.

Flaky verification is an architectural defect for autonomous maintenance
because it makes agent error indistinguishable from environmental noise.

------------------------------------------------------------------------

## 21. Computable Change Impact

Repositories SHOULD make change impact mechanically queryable where
practical.

Impact analysis SHOULD connect a symbol, contract, event, schema, or
context to relevant:

-   owners;
-   consumers;
-   contracts;
-   persistence;
-   effects;
-   specifications;
-   decisions;
-   compatibility guarantees.

Impact results MUST NOT present incomplete knowledge as certainty.

Where completeness cannot be guaranteed, results SHOULD distinguish:

-   **known**;
-   **inferred**;
-   **possible**;
-   **unknown**.

They SHOULD report coverage or confidence when meaningful.

Example:

``` text
Known consumers:             3
Possible dynamic consumers:  2
External consumers:          unknown
Static graph coverage:       high
Confidence:                  medium
```

An uncertainty signal from impact analysis is itself a
context-escalation trigger.

------------------------------------------------------------------------

## 22. Diagnostic Surface

Runtime behavior SHOULD produce structured, actionable evidence.

Errors, traces, logs, and operation results are interfaces consumed by
humans and agents.

A diagnostic SHOULD expose, when appropriate:

-   stable identifier/code;
-   owning Architectural Context;
-   operation;
-   relevant state transition;
-   reason;
-   causal chain;
-   correlation/trace identifier;
-   safe relevant inputs;
-   external calls/effects;
-   remediation or next inspection point.

Observability is **runtime context generation**.

An agent SHOULD be able to move from symptom → owning context →
operation → relevant evidence with minimal archaeology.

------------------------------------------------------------------------

## 23. Failure Containment

Assume probabilistic maintainers will occasionally make plausible but
incorrect changes.

Architecture MUST therefore optimize not only for successful changes,
but for safe failure.

Prefer:

``` text
local mistake
  ↓
local rejection or diagnostic
  ↓
bounded consequence
```

over:

``` text
local mistake
  ↓
shared hidden abstraction
  ↓
unrelated consumers
  ↓
distant runtime failure
```

Shared components with high fan-out SHOULD have correspondingly stronger
contracts, proof obligations, compatibility protection, and review
requirements.

------------------------------------------------------------------------

## 24. Reversibility

Incorrect changes SHOULD be cheap to isolate and undo.

Prefer, where appropriate:

-   small coherent changes;
-   additive evolution before destructive evolution;
-   explicit migrations;
-   backward-compatible transitions;
-   reversible rollout mechanisms;
-   independently verifiable contexts.

Irreversible operations require stronger proof and authority than
reversible ones.

------------------------------------------------------------------------

## 25. Authority Boundary

An **Authority Boundary** defines what a maintainer or agent is
permitted to change, execute, approve, publish, migrate, release, or
access.

Authority is distinct from the Effect Surface.

Code may technically be capable of an effect that a particular actor is
not authorized to perform.

High-risk operations SHOULD expose explicit authority requirements,
including where applicable:

-   public protocol changes;
-   production data mutation;
-   external communication;
-   credential/security changes;
-   destructive migrations;
-   compatibility removal;
-   compliance controls;
-   deployment or release approval.

Architecture and tooling SHOULD make authority violations difficult to
perform accidentally.

------------------------------------------------------------------------

## 26. Parallel Agent Isolation

Architectural boundaries SHOULD also support work isolation.

Independent tasks SHOULD modify disjoint contexts whenever the domain
permits it.

High-churn shared files, global registries, broad utility modules, and
centralized mutable configuration increase **Agent Conflict Surface**
and SHOULD be minimized.

Parallel work SHOULD coordinate through stable contracts rather than
shared implementation details.

------------------------------------------------------------------------

## 27. The Seven Aligned Boundaries

A mature Architectural Context attempts to align seven boundaries:

1.  **Ownership Boundary** --- who is responsible for the behavior?
2.  **Reasoning Boundary** --- what must be understood together?
3.  **Change Boundary** --- what normally changes together?
4.  **Contract Boundary** --- what may cross the context boundary?
5.  **Effect/Failure Boundary** --- what can happen, and how far can
    failure propagate?
6.  **Verification Boundary** --- what can be proven locally?
7.  **Authority Boundary** --- what may this actor change or execute?

Perfect alignment is not always possible.

Misalignment SHOULD be explicit because it predicts maintenance cost.

A repository where local behavior requires global reasoning, local
changes require global verification, or local effects escape ownership
boundaries is structurally hostile to autonomous maintenance.

------------------------------------------------------------------------

## 28. Risk-Proportional Rigor

Architecture SHOULD scale protection according to risk.

Consider:

-   consequence of failure;
-   uncertainty;
-   number of consumers;
-   rate of change;
-   integration complexity;
-   irreversibility;
-   security/compliance impact.

Low-risk behavior MAY remain simple.

High-risk behavior SHOULD receive stronger schemas, invariants, property
specifications, compatibility checks, diagnostics, effect constraints,
proof obligations, and authority controls.

Do not impose high-risk ceremony on trivial code.

------------------------------------------------------------------------

## 29. Architecture Rules Must Be Executable

If an architectural rule can be enforced deterministically, it SHOULD be
enforced deterministically.

Examples include:

-   allowed dependencies;
-   public/private boundaries;
-   cycles;
-   schema compatibility;
-   effect permissions;
-   ownership rules;
-   generated-artifact freshness;
-   architectural naming conventions where useful.

Prose explains architecture. Tooling protects it.

------------------------------------------------------------------------

## 30. Agent Change Protocol

For ordinary maintenance, agents SHOULD:

1.  **Classify** the requested behavior and likely Architectural
    Context.
2.  **Discover** using semantic search, maps, indexes, or equivalent
    routing.
3.  **Load** the context metadata and establish ownership.
4.  **Read** public contracts/schemas and relevant executable
    specifications before relying on implementation behavior.
5.  **Establish** relevant invariants, effects, decisions, authority,
    and proof obligations.
6.  **Escalate** context whenever a mandatory trigger applies.
7.  **Query impact** when public contracts, effects, persistence,
    events, or shared behavior may change.
8.  **Make** the smallest coherent change; avoid unrelated refactoring.
9.  **Verify locally** using the cheapest relevant proof operation.
10. **Expand verification** according to impact, risk, and Evidence
    Boundary.
11. **Inspect runtime evidence** when the task involves observed
    behavior or deployed execution.
12. **Report residual uncertainty** rather than converting unknowns into
    certainty.
13. **Update intent/history artifacts only when architectural intent
    actually changed.**

------------------------------------------------------------------------

## 31. Refactoring Protocol

Refactoring SHOULD reduce one or more of:

-   uncertain reasoning;
-   reasoning distance;
-   context noise;
-   dependency/effect ambiguity;
-   change surface;
-   verification latency;
-   blast radius;
-   diagnostic cost;
-   agent conflict surface.

Before introducing shared abstraction, ask:

1.  Is this duplicated syntax, implementation, policy, or invariant?
2.  Must these instances evolve together?
3.  Does the abstraction reduce or increase reasoning hops?
4.  Does it create new cross-context coupling?
5.  What becomes the blast radius of changing it?
6.  Can its contract and effects be mechanically constrained?

When architecture makes a change difficult, diagnose before abstracting.
Possible causes include:

-   wrong ownership;
-   excessive coupling;
-   missing boundary;
-   hidden dependency/effect;
-   missing invariant;
-   missing specification;
-   poor semantic addressability;
-   genuine domain complexity;
-   accidental historical complexity.

------------------------------------------------------------------------

## 32. Anti-Patterns

Treat these as warning signals:

-   **Context Explosion** --- small changes require broad repository
    understanding.
-   **Abstraction Maze** --- behavior is hidden behind many low-value
    reasoning hops.
-   **Shared-Code Gravity** --- unrelated contexts accumulate
    dependencies on generic shared areas.
-   **Documentation Dependency** --- correctness relies on prose that
    tooling could enforce.
-   **Invisible Behavior** --- important effects or wiring are difficult
    to discover.
-   **Shotgun Change** --- one behavior change requires scattered
    unrelated edits.
-   **Verification Cliff** --- only broad system tests can verify local
    behavior.
-   **False Precision** --- generated maps or impact tools hide
    uncertainty.
-   **Metadata Drift** --- high-authority context disagrees with
    implementation.
-   **Historical Archaeology** --- rationale exists only in
    commits/tickets/conversations.
-   **Authority Ambiguity** --- agents cannot tell what they may safely
    change or execute.
-   **Global Conflict Surface** --- independent tasks repeatedly collide
    in shared files.

------------------------------------------------------------------------

## 33. Metrics and Signals

Metrics are diagnostic signals, not compliance scores.

Projects MAY observe:

-   Reasoning Boundary Size;
-   Context Signal Density;
-   files/contexts touched per change;
-   public contract surface changed;
-   dependency and effect fan-out;
-   proof latency;
-   Decision Retrieval Cost;
-   Diagnostic Resolution Cost;
-   Agent Conflict Surface;
-   rollback granularity;
-   impact-analysis coverage/confidence.

The core specification intentionally does not prescribe universal
formulas.

Operational definitions SHOULD be validated against representative
maintenance tasks and SHOULD remain separate rather than collapsed into
one score.

------------------------------------------------------------------------

## 34. What Contextual Architecture Does Not Require

It does **not** require:

-   one programming language;
-   one framework;
-   object orientation;
-   functional programming;
-   vertical slices;
-   microservices;
-   monoliths;
-   one directory layout;
-   one manifest filename;
-   one or two files per feature;
-   fixed file-size limits;
-   fixed import-depth limits;
-   interfaces around every implementation;
-   universal event-driven communication;
-   zero duplication;
-   reading all documentation before changing code.

Mechanisms are subordinate to the objective.

------------------------------------------------------------------------

## 35. Definition of Success

A repository implementing Contextual Architecture should allow an
unfamiliar capable agent to answer, cheaply and with explicit
confidence:

1.  **Where is the behavior?**
2.  **Who owns it?**
3.  **What should I read?**
4.  **What does it promise?**
5.  **What must remain true?**
6.  **What can it affect?**
7.  **Why is it this way?**
8.  **What will my change affect?**
9.  **What am I authorized to do?**
10. **How do I prove the change?**
11. **What does that proof not prove?**
12. **What actually happened at runtime?**
13. **What uncertainty remains?**
14. **How cheaply can I undo the change if wrong?**

The agent should not need global understanding unless the change
genuinely has global scope.

------------------------------------------------------------------------

## 36. Final Rule

Contextual Architecture exists to make partial understanding safe.

> **Make the right context easy to find, the valid solution space
> narrow, the wrong dependency hard to express, the intended behavior
> executable, the consequences visible, the proof explicit about its
> limits, the uncertainty visible, and the mistake reversible.**

Or, more compactly:

> **Minimize uncertain reasoning. Mechanize what can be known. Bound
> what can go wrong.**
