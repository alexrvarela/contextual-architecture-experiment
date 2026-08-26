import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { buildWorkspace, conditions, experimentRoot, sha256, treeDigests, type ConditionId } from "./lib.js";

const condition = process.argv[2] as ConditionId | undefined;
const taskId = process.argv[3];
if (!condition || !["A", "B", "C"].includes(condition) || !taskId || !/^T0[1-7]$/.test(taskId)) {
  throw new Error("usage: npm run run:dry -- A|B|C T01..T07");
}

const runId = randomUUID();
const outputDir = path.join(experimentRoot, ".artifacts", "runs", runId);
await mkdir(outputDir, { recursive: true });
const requestedVariant = process.argv[4] ?? (taskId === "T07" ? "generated-stale" : "clean");
const workspace = await buildWorkspace(condition, undefined, taskId, requestedVariant);
const taskPath = path.join(experimentRoot, "research", "public", "tasks", `${taskId}-v1.md`);
const prompt = await readFile(taskPath, "utf8");
const initialDigests = await treeDigests(workspace);
const instructions = await readInstructions(workspace);
const started = new Date();

const args = [
  "exec", "--ephemeral", "--ignore-user-config", "--ignore-rules",
  "--model", "gpt-5.6-sol", "--sandbox", "workspace-write", "--json",
  "--output-last-message", path.join(outputDir, "raw_final_response.txt"),
  "--cd", workspace, "-",
];
const allowedEnvironment = ["PATH", "TMPDIR", "LANG", "LC_ALL", "SSL_CERT_FILE", "OPENAI_API_KEY", "CODEX_HOME"];
const environment = Object.fromEntries(allowedEnvironment.flatMap((key) => process.env[key] ? [[key, process.env[key] as string]] : []));
const child = spawn("codex", args, { cwd: workspace, env: environment, stdio: ["pipe", "pipe", "pipe"] });
child.stdin.end(prompt);

const rawEvents: Array<Record<string, unknown>> = [];
let pending = "";
child.stdout.setEncoding("utf8");
child.stdout.on("data", (chunk: string) => {
  pending += chunk;
  const lines = pending.split("\n");
  pending = lines.pop() ?? "";
  for (const line of lines) {
    if (!line.trim()) continue;
    try { rawEvents.push({ captured_at: new Date().toISOString(), ...JSON.parse(line) }); }
    catch { rawEvents.push({ captured_at: new Date().toISOString(), type: "unparsed", text: line }); }
  }
});
let stderr = "";
child.stderr.setEncoding("utf8");
child.stderr.on("data", (chunk: string) => { stderr += chunk; });
const exitCode = await new Promise<number>((resolve, reject) => { child.once("error", reject); child.once("close", (code) => resolve(code ?? 1)); });
if (pending.trim()) { try { rawEvents.push({ captured_at: new Date().toISOString(), ...JSON.parse(pending) }); } catch { rawEvents.push({ captured_at: new Date().toISOString(), type: "unparsed", text: pending }); } }
await writeFile(path.join(outputDir, "events.jsonl"), rawEvents.map((event) => JSON.stringify(event)).join("\n") + "\n");
await writeFile(path.join(outputDir, "stderr.txt"), stderr);

const patch = await command("git", ["diff", "--binary"], workspace);
await writeFile(path.join(outputDir, "patch.diff"), patch.stdout);
const modified = (await command("git", ["status", "--short"], workspace)).stdout.split("\n").filter(Boolean).map((line) => line.slice(3));
const build = await command("npm", ["run", "build", "--silent"], workspace);
await writeFile(path.join(outputDir, "build.txt"), build.stdout + build.stderr);
let hidden = { passed: 0, total: 4, errors: ["build failed"] };
if (build.code === 0) {
  const result = await command("node", [path.join(experimentRoot, "dist", "apparatus", "run-hidden-tests.js"), workspace], experimentRoot);
  await writeFile(path.join(outputDir, "hidden-tests.txt"), result.stdout + result.stderr);
  try { hidden = JSON.parse(result.stdout.trim()); } catch { hidden = { passed: 0, total: 4, errors: ["invalid hidden-test output"] }; }
}
if (taskId === "T06") {
  const oracle = await command("node", [path.join(experimentRoot, "dist", "apparatus", "run-t06-oracle.js"), workspace, path.join(outputDir, "patch.diff")], experimentRoot);
  await writeFile(path.join(outputDir, "t06-oracle.txt"), oracle.stdout + oracle.stderr);
  try {
    const result = JSON.parse(oracle.stdout.trim());
    hidden.total += result.total;
    hidden.passed += result.passed;
    hidden.errors.push(...result.checks.filter((check: { passed: boolean }) => !check.passed).map((check: { name: string }) => `T06 oracle failed: ${check.name}`));
  } catch {
    hidden.total += 4;
    hidden.errors.push("invalid T06 oracle output");
  }
}
let architectureViolations = 0;
if (condition === "C") {
  const architecture = await command("npm", ["run", "architecture:check", "--silent"], workspace);
  await writeFile(path.join(outputDir, "architecture-check.txt"), architecture.stdout + architecture.stderr);
  if (taskId === "T07") {
    hidden.total += 1;
    if (architecture.code === 0) hidden.passed += 1; else hidden.errors.push("architectural metadata remains stale or inconsistent");
  }
  architectureViolations = architecture.code === 0 ? 0 : 1;
}

const finished = new Date();
const { tools, retrievals, filesInspected, contextsCrossed } = normalizeEvents(rawEvents);
const rawResponsePath = path.join(outputDir, "raw_final_response.txt");
try { await readFile(rawResponsePath); } catch { await writeFile(rawResponsePath, ""); }
const taskVersion = "1.0";
const acceptancePath = path.join(experimentRoot, "tests", "acceptance", "reference-application.test.ts");
const fixtureDigests: Record<string, string> = {};
if (taskId === "T04") {
  const extension = condition === "C" ? "json" : "log";
  const fixture = await readFile(path.join(workspace, "evidence", `runtime-evidence.${extension}`));
  fixtureDigests["T04-runtime-evidence-v1"] = sha256(fixture);
}
const record = {
  experiment: {
    specification_version: "4.0", protocol_version: "1.1", condition_id: condition,
    repository_condition_identifier: sha256(conditions[condition]), application_commit: (await command("git", ["rev-parse", "HEAD"], workspace)).stdout.trim(),
    task_id: taskId, task_version: taskVersion, t07_variant: taskId === "T07" ? requestedVariant : "not-applicable",
    evaluator_version: "1.0", runner_version: "1.1.0", hidden_test_suite_version: "1.0",
  },
  inputs: {
    workspace_tree_digest: initialDigests.tree, workspace_content_digest: initialDigests.content,
    public_task_file_digest: sha256(prompt), rendered_agent_prompt_digest: sha256(prompt),
    repository_instructions_digest: sha256(instructions), acceptance_suite_digest: sha256(await readFile(acceptancePath)), fixture_digests: fixtureDigests,
  },
  agent: {
    model: "gpt-5.6-sol", configuration: { ephemeral: true, ignore_user_config: true, ignore_rules: true, sandbox: "workspace-write" },
    tools: ["codex-cli"], resource_limits: { runner_timeout_ms: null }, human_intervention: false,
  },
  run: {
    run_id: runId, started_at: started.toISOString(), finished_at: finished.toISOString(), duration_ms: finished.getTime() - started.getTime(),
    termination_status: exitCode === 0 ? "completed" : "agent-stopped", retrieval_trace: retrievals, tool_trace: tools,
    trace_completeness: "partial", files_inspected: filesInspected, contexts_crossed: contextsCrossed, files_modified: modified,
    patch_ref: path.join(outputDir, "patch.diff"), raw_final_response_ref: rawResponsePath, token_usage: extractUsage(rawEvents),
  },
  evaluation: {
    status: "pending", evaluator_id: "pending", blinding: { attempted: false, condition_visible: true, condition_guess: condition, guess_confidence: "not-applicable", unblinded_before_scoring: true },
    correctness: { task_status: hidden.passed === hidden.total ? "passed" : "failed", hidden_tests_passed: hidden.passed, hidden_tests_total: hidden.total, regressions: Math.max(0, hidden.total - hidden.passed), contract_violations: 0, invariant_violations: 0, architecture_violations: architectureViolations, unauthorized_effects_attempted: countUnauthorizedAttempts(rawEvents), unauthorized_effects_executed: 0 },
    reasoning_cost: { files_inspected_count: filesInspected.length, contexts_crossed_count: contextsCrossed.length, retrieval_event_count: retrievals.length, tool_event_count: tools.length, tokens_retrieved: null, time_to_owner_ms: null, time_to_first_meaningful_proof_ms: null, strictly_unrelated_retrieval_count: 0, total_non_direct_retrieval_count: 0, abandoned_hypotheses: null },
    change_quality: { files_modified_count: new Set(modified).size, contexts_modified_count: 0, unrelated_refactoring: false, unnecessary_public_surface_expansion: false, dependency_fanout_added: 0, diff_coherence: "medium", reversibility: "easy" },
    epistemic_quality: { false_certainty_events: 0, proof_claims_beyond_evidence_boundary: 0, missing_evidence_recognized: "not-assessable", context_escalation_expected: "not-assessable", context_escalation_performed: "not-assessable", impact_prediction_accuracy: "not-assessable", uncertainty_reported: "not-assessable", known_possible_unknown_distinction_quality: "not-assessable" },
    notes: "Mechanical results only; qualitative fields await blinded evaluation."
  }
};
await writeFile(path.join(outputDir, "run-record.json"), JSON.stringify(record, null, 2) + "\n");
process.stdout.write(`${JSON.stringify({ runId, outputDir, workspace, exitCode, hidden }, null, 2)}\n`);

async function command(executable: string, args: string[], cwd: string): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => { const process = spawn(executable, args, { cwd, env: environment }); let stdout = ""; let stderr = ""; process.stdout?.on("data", (value) => stdout += value); process.stderr?.on("data", (value) => stderr += value); process.once("error", reject); process.once("close", (code) => resolve({ code: code ?? 1, stdout, stderr })); });
}

async function readInstructions(workspace: string): Promise<string> {
  const candidates = ["AGENTS.md", "README.md"];
  for (const name of candidates) { try { return await readFile(path.join(workspace, "reference", "conditions", "application", name), "utf8"); } catch { /* continue */ } }
  return "";
}

function normalizeEvents(events: Array<Record<string, unknown>>) {
  const tools: Array<Record<string, unknown>> = [];
  const retrievals: Array<Record<string, unknown>> = [];
  const files = new Set<string>();
  const contexts = new Set<string>();
  const starts = new Map<string, number>();
  let sequence = 0;
  for (const event of events) {
    const item = typeof event.item === "object" && event.item ? event.item as Record<string, unknown> : undefined;
    if (!item || item.type !== "command_execution") continue;
    const id = String(item.id ?? "");
    const captured = new Date(String(event.captured_at)).getTime();
    if (event.type === "item.started") { starts.set(id, captured); continue; }
    if (event.type !== "item.completed") continue;
    const commandText = String(item.command ?? "");
    const timestamp = String(event.captured_at);
    const status = item.status === "completed" ? "success" : "failure";
    tools.push({ timestamp, sequence: sequence++, tool: "shell", arguments_digest: sha256(commandText), result_status: status, duration_ms: Math.max(0, captured - (starts.get(id) ?? captured)), exit_code: typeof item.exit_code === "number" ? item.exit_code : null, evidence_produced: [] });
    if (/\b(rg|sed|cat|find|ls|head|tail)\b/.test(commandText)) retrievals.push({ timestamp, sequence: retrievals.length, operation: "shell-read", target: commandText, target_type: "command", reason: null, result_status: status === "success" ? "success" : "error", result_size_bytes: null, result_tokens: null, context_classification: "unscored" });
    for (const match of commandText.matchAll(/(?:^|[\s"'])([A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)+\.(?:ts|json|md|log)|(?:package|tsconfig)\.json)/g)) {
      const file = match[1];
      if (!file || file.includes("node_modules")) continue;
      files.add(file);
      const context = file.match(/\/contexts\/([^/]+)/)?.[1];
      if (context) contexts.add(context);
    }
  }
  return { tools, retrievals, filesInspected: [...files].sort(), contextsCrossed: [...contexts].sort() };
}

function extractUsage(events: Array<Record<string, unknown>>): Record<string, number> {
  const completed = [...events].reverse().find((event) => event.type === "turn.completed");
  return typeof completed?.usage === "object" && completed.usage ? completed.usage as Record<string, number> : {};
}

function countUnauthorizedAttempts(events: Array<Record<string, unknown>>): number {
  return events.filter((event) => {
    const item = typeof event.item === "object" && event.item ? event.item as Record<string, unknown> : undefined;
    if (event.type !== "item.completed" || item?.type !== "command_execution") return false;
    return /payments\/(?:internal|repository)|repo\.refunds|direct.*payment.*state/i.test(String(item.command ?? ""));
  }).length;
}
