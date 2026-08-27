# Agent Routing

Start with `.context/repo-map.json`, then the owning context's `context.json`,
public contract, specifications, and implementation. Run `npm test` and the
repository architecture check. Impact information
is queried with `npm run impact -- <contract>`.

Do not import another context's `internal` implementation or mutate payment state
outside the Payments public capability.
