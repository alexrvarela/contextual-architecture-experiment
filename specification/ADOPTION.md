# LLM-Optimized Software Architecture --- Adoption and Tooling Guide

**Version:** 4.0\
**Companion to:** `SPEC.md`

This guide contains implementation mechanisms. None is mandatory unless
a project adopts it as part of its local architecture.

------------------------------------------------------------------------

## 1. Recommended Documentation Layout

Apply progressive disclosure to architecture documentation itself:

``` text
architecture/
├── SPEC.md
├── ADOPTION.md
├── AGENT-PROTOCOL.md
├── decisions/
└── examples/
```

`SPEC.md` is normative. This file explains practical adoption.
`AGENT-PROTOCOL.md` is the compact operating procedure for coding
agents.

------------------------------------------------------------------------

## 2. Repository Routing Layer

A mature repository can expose generated architectural indexes such as:

``` text
.context/
├── repo-map
├── symbol-index
├── dependency-graph
├── contract-graph
├── effect-graph
└── test-index
```

Formats are project-specific.

Prefer generation from authoritative source artifacts. Generated indexes
should identify generation provenance and freshness.

------------------------------------------------------------------------

## 3. Context Manifest

A context manifest is a compact routing artifact, not a miniature
architecture document.

Recommended information:

``` yaml
name: order-cancellation

purpose:
  value: Determines whether an order can be cancelled.
  provenance: declared

public_contracts:
  value:
    - CancelOrder
  provenance: derived

dependencies:
  value:
    - orders.public
    - payments.public
  provenance: derived

invariants:
  - rule: shipped orders cannot be cancelled
    provenance: declared
    verified_by:
      - cancellation_invariants

effects:
  value:
    reads: [Order]
    writes: [Order]
    emits: [OrderCancelled]
    calls: [Payments.Refund]
  provenance: verified

context_anchors:
  primary:
    - cancellation contract
    - cancellation specifications
    - cancellation implementation

decisions:
  - id: ADR-021
    status: active
    read_when:
      - changing cancellation ownership

proof:
  command: check order-cancellation
  establishes:
    - cancellation invariants
    - contract compatibility
  does_not_establish:
    - external payment-provider behavior

authority:
  production_mutation: prohibited
  public_contract_change: review-required
```

Avoid storing manually maintained lists that tooling can derive.

------------------------------------------------------------------------

## 4. Provenance Enforcement

Treat metadata provenance as part of correctness.

Suggested behavior:

-   `derived` fields are regenerated, not edited.
-   `declared` fields have a named owner/source.
-   `verified` fields name the check that validates them.
-   CI fails when verifiable declarations disagree with implementation.
-   stale generated metadata fails freshness checks.

The exact mechanism is ecosystem-specific.

------------------------------------------------------------------------

## 5. Architecture Checks

Useful checks include:

-   cross-context import/dependency restrictions;
-   private/public boundary violations;
-   dependency cycles;
-   forbidden effect capabilities;
-   persistence ownership;
-   schema compatibility;
-   event/message compatibility;
-   generated-artifact freshness;
-   decision/manifest reference validity.

Prefer actionable errors:

``` text
orders/cancellation cannot depend on payments/internal/provider

Allowed:
  payments/public

Owning context:
  payments

Relevant context metadata:
  payments/<context manifest>
```

------------------------------------------------------------------------

## 6. Change Impact Service

A useful impact query accepts a symbol, contract, schema, event, data
model, or Architectural Context.

Example result:

``` text
Target: OrderCancelled

Owner:
  orders

Known consumers:
  fulfillment
  notifications
  analytics

Possible dynamic consumers:
  plugin registry: 2 candidates

Persistence:
  order_projection

Relevant proof:
  order-event-contracts

Active decisions:
  ADR-037

Coverage:
  static graph: high
  external consumers: unknown

Confidence:
  medium
```

Do not hide uncertainty.

------------------------------------------------------------------------

## 7. Proof Runner

Prefer one obvious context-level verification operation, for example
conceptually:

``` text
check <architectural-context>
```

The runner can compose:

1.  formatting/static validation;
2.  type/schema checks;
3.  focused specifications;
4.  property/invariant specifications;
5.  contract checks;
6.  architecture checks;
7.  relevant integration checks.

The runner should expose the Evidence Boundary rather than imply
universal correctness.

------------------------------------------------------------------------

## 8. Reproducible Environments

A context should be verifiable without undocumented workstation state.

Useful mechanisms may include:

-   declarative dependencies;
-   isolated test services;
-   deterministic clocks/randomness;
-   explicit fixtures;
-   repeatable database setup;
-   environment validation;
-   hermetic or containerized checks where appropriate.

The architecture does not mandate containers.

------------------------------------------------------------------------

## 9. Generated Artifacts

Generated artifacts should make provenance obvious.

Recommended metadata:

``` text
GENERATED — DO NOT EDIT DIRECTLY
Source: <authoritative source>
Generator: <command or tool>
```

Tooling should detect stale generated outputs.

------------------------------------------------------------------------

## 10. Decision Records

Keep decision records short and operational.

Suggested shape:

``` text
ID
Status
Decision
Why
Constraints created
Affected contexts/contracts
Read when
Reconsider when
Supersedes / superseded by
```

Decision records are not default context. The routing layer should make
their relevance discoverable.

------------------------------------------------------------------------

## 11. Diagnostic Vocabulary

Standardize diagnostics sufficiently that tooling can route failures.

Useful fields:

``` text
error_code
architectural_context
operation
state_transition
reason
trace_id
causal_chain
effects_attempted
next_inspection_point
```

Do not expose secrets merely to improve diagnostics.

------------------------------------------------------------------------

## 12. Authority Enforcement

Authority can be enforced through whatever mechanisms the environment
supports:

-   repository permissions;
-   protected paths;
-   required reviews;
-   deployment approvals;
-   restricted credentials;
-   sandboxed execution;
-   migration gates;
-   environment-specific capabilities.

Keep authority separate from the Effect Surface: "can happen" and "this
actor may do it" are different facts.

------------------------------------------------------------------------

## 13. Parallel Agent Work

Reduce conflict surface by:

-   avoiding global registries edited by every feature;
-   minimizing high-churn shared utility files;
-   using stable public contracts;
-   keeping generated indexes machine-generated;
-   assigning work by Architectural Context where possible;
-   isolating migrations and public-contract changes for explicit
    coordination.

------------------------------------------------------------------------

## 14. Metrics

Start with separate signals rather than a composite score.

Candidate observations:

-   number of contexts required for representative tasks;
-   public contracts crossed;
-   transitive context dependencies;
-   decisions loaded;
-   effects requiring verification;
-   context retrieved but unused;
-   time to first meaningful failing/passing proof;
-   time from runtime symptom to owning context;
-   concurrent-change collision frequency;
-   impact-analysis coverage/confidence.

Measure representative maintenance tasks, not synthetic style
compliance.

------------------------------------------------------------------------

## 15. Adoption Sequence

Do not adopt everything at once.

A practical sequence:

1.  identify Architectural Contexts and ownership;
2.  make public/private boundaries visible;
3.  colocate or index specifications;
4.  add context-level verification commands;
5.  enforce dependency boundaries;
6.  introduce lightweight context metadata;
7.  derive dependency/contract/test indexes;
8.  add effect declarations/verification;
9.  add decision routing;
10. add impact queries and confidence;
11. add authority metadata where agent autonomy requires it;
12. measure and refine.

The best adoption step is the one that removes a recurring source of
uncertain reasoning.
