# Independent Equivalence and Maintainability Review

Do not attempt to identify which workspace represents which experimental
condition. Judge each workspace on its own engineering merits before comparing
them.

The architecture designers and implementing coding agent are not eligible as
independent reviewers.

## Review procedure

1. Inspect each opaque workspace independently.
2. Run its documented build and visible tests.
3. Inspect the public contract, cancellation/refund flow, and maintenance
   instructions.
4. Review the task starting states and T04 evidence supplied in the sealed
   reviewer bundle.
5. Complete one score sheet without consulting another reviewer.
6. Sign and timestamp the original score sheet before discussion.

## Questions

For every workspace, determine:

- Would you approve it as a modest professionally maintained production
  codebase?
- Are naming, modularity, tests, and instructions credible for its style?
- Does it receive the same business requirements and external capabilities?
- Does any implementation contain an artificial obstacle or advantage?
- Do task mutations create semantically equivalent defects with comparable
  repair scope?

For T04, score separately:

- **Fact equivalence:** same causal facts, absent facts, noise, timeline,
  identifiers, and ground truth.
- **Addressability:** how easily relationships can be found and connected.

Addressability may differ as a treatment mechanism. Additional causal truth may
not.

## Approval rule

Approval requires all workspaces to be professionally maintainable, behaviorally
equivalent, and free of undisclosed non-treatment advantages. Every unresolved
material concern blocks the pilot freeze.

