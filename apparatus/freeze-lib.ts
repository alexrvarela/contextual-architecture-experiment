import { execFile as execFileCallback } from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { buildWorkspace, experimentRoot, sha256, treeDigests, type ConditionId } from "./lib.js";

const execFile = promisify(execFileCallback);

export const frozenArtifactPaths = [
  "specification/SPEC.md",
  "specification/AGENT-PROTOCOL.md",
  "specification/ADOPTION.md",
  "research/preregistration/PREREGISTRATION-DRAFT.md",
  "reference/conditions/a-conventional",
  "reference/conditions/b-llm-optimized-core",
  "reference/conditions/c-llm-optimized-infrastructure",
  "reference/shared",
  "reference/visible-tests",
  "reference/workspace-package.json",
  "reference/workspace-tsconfig.json",
  "research/public/tasks",
  "research/private/tasks",
  "research/private/fixtures",
  "research/private/t06",
  "research/evaluators/EVALUATOR-PROCEDURE.md",
  "research/evaluators/calibration",
  "research/equivalence/review-packet",
  "research/private/calibration",
  "research/private/rubrics/RUBRIC-v1.md",
  "research/schemas",
  "research/freeze/pilot-freeze.schema.json",
  "tests",
  "apparatus",
  "package.json",
  "package-lock.json",
  "tsconfig.json"
] as const;

export async function artifactRecord(relative: string): Promise<{ path: string; kind: "file" | "directory"; sha256: string }> {
  const absolute = path.join(experimentRoot, relative);
  const info = await stat(absolute);
  if (info.isDirectory()) return { path: relative, kind: "directory", sha256: (await treeDigests(absolute)).content };
  return { path: relative, kind: "file", sha256: sha256(await readFile(absolute)) };
}

export interface StartingState { id: string; condition: ConditionId; task: string; variant: string; commit: string; tree: string }

export function plannedStates(): Array<{ condition: ConditionId; task: string; variant: string }> {
  const states: Array<{ condition: ConditionId; task: string; variant: string }> = [];
  for (const condition of ["A", "B", "C"] as ConditionId[]) for (let task = 1; task <= 6; task += 1) states.push({ condition, task: `T0${task}`, variant: "not-applicable" });
  states.push({ condition: "A", task: "T07", variant: "clean" }, { condition: "B", task: "T07", variant: "clean" });
  for (const variant of ["clean", "declared-unverified", "verified-failing", "generated-stale", "accurate-incomplete", "conflicting-sources"]) states.push({ condition: "C", task: "T07", variant });
  return states;
}

export async function reconstructState(condition: ConditionId, task: string, variant: string): Promise<StartingState> {
  const workspace = await buildWorkspace(condition, undefined, task, variant, false);
  const commit = (await execFile("git", ["rev-parse", "HEAD"], { cwd: workspace })).stdout.trim();
  const tree = (await execFile("git", ["rev-parse", "HEAD^{tree}"], { cwd: workspace })).stdout.trim();
  return { id: `${condition}:${task}:${variant}`, condition, task, variant, commit, tree };
}

export async function toolVersions(): Promise<{ node: string; npm: string; codex: string }> {
  const node = (await execFile("node", ["--version"])).stdout.trim();
  const npm = (await execFile("npm", ["--version"])).stdout.trim();
  const codex = (await execFile("codex", ["--version"])).stdout.trim();
  return { node, npm, codex };
}
