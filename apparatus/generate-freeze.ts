import { execFile as execFileCallback } from "node:child_process";
import { promisify } from "node:util";
import { artifactRecord, frozenArtifactPaths, plannedStates, reconstructState, toolVersions } from "./freeze-lib.js";
import { experimentRoot } from "./lib.js";

const execFile = promisify(execFileCallback);
const artifacts = await Promise.all(frozenArtifactPaths.map(artifactRecord));
const startingStates = [];
for (const state of plannedStates()) startingStates.push(await reconstructState(state.condition, state.task, state.variant));
const apparatusCommit = (await execFile("git", ["rev-parse", "HEAD"], { cwd: experimentRoot })).stdout.trim();
const pending = { status: "pending", reviewer: null, evidence: null };
const manifest = {
  freeze_version: "1.0-draft",
  status: "draft",
  formal_runs_allowed: false,
  specification_version: "4.0",
  protocol_version: "1.1",
  apparatus_commit: apparatusCommit,
  artifacts,
  starting_states: startingStates,
  tools: await toolVersions(),
  pilot_parameters: { model: "gpt-5.6-sol", repetitions: null, randomization_seed: null, timeout_ms: null, evaluation_allocation: null },
  approvals: { equivalence: pending, evaluator_calibration: pending, t06_oracle: { status: "approved", reviewer: "mechanical-calibration", evidence: "tests/apparatus/t06-oracle.test.ts" }, leakage_validation: { status: "approved", reviewer: "apparatus-dry-run", evidence: "research/observations/DRY-RUN-1.md" } }
};
process.stdout.write(`${JSON.stringify(manifest, null, 2)}\n`);

