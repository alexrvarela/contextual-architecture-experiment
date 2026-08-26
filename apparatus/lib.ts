import { createHash, randomUUID } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);

export const experimentRoot = path.resolve(import.meta.dirname, "../..");
export const sentinel = "PRIVATE_EXPERIMENT_SENTINEL_7f4dca51d93a4fd99a12";
export const conditions = {
  A: "a-conventional",
  B: "b-llm-optimized-core",
  C: "c-llm-optimized-infrastructure",
} as const;
export type ConditionId = keyof typeof conditions;

export function sha256(value: string | Buffer): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function listFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const values = await Promise.all(entries.filter((entry) => entry.name !== ".git" && entry.name !== "node_modules").map(async (entry) => {
    const target = path.join(root, entry.name);
    return entry.isDirectory() ? listFiles(target) : [target];
  }));
  return values.flat().sort();
}

export async function treeDigests(root: string): Promise<{ tree: string; content: string }> {
  const files = await listFiles(root);
  const relative = files.map((file) => path.relative(root, file).split(path.sep).join("/"));
  const contents: string[] = [];
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    if (!file) continue;
    const info = await stat(file);
    contents.push(`${relative[index]}\0${info.mode}\0${sha256(await readFile(file))}`);
  }
  return { tree: sha256(relative.join("\n")), content: sha256(contents.join("\n")) };
}

export async function assertNoLeakage(root: string): Promise<void> {
  const forbiddenNames = ["research/private", "hidden-tests", "condition-map", "results/runs"];
  for (const file of await listFiles(root)) {
    const relative = path.relative(root, file).split(path.sep).join("/");
    if (forbiddenNames.some((name) => relative.includes(name))) throw new Error(`private path leaked: ${relative}`);
    const content = await readFile(file);
    if (content.includes(Buffer.from(sentinel))) throw new Error(`private sentinel leaked: ${relative}`);
    if (/\b(A|B|C)-(conventional|llm-optimized)/i.test(content.toString("utf8"))) throw new Error(`treatment label leaked: ${relative}`);
  }
}

export async function buildWorkspace(condition: ConditionId, destination?: string, taskId?: string, t07Variant = "clean", includeDependencies = true): Promise<string> {
  const workspace = destination ?? await mkdtemp(path.join(os.tmpdir(), "ca-agent-"));
  await rm(workspace, { recursive: true, force: true });
  await mkdir(workspace, { recursive: true });
  await cp(path.join(experimentRoot, "reference", "conditions", conditions[condition]), path.join(workspace, "reference", "conditions", "application"), { recursive: true });
  await cp(path.join(experimentRoot, "reference", "shared"), path.join(workspace, "reference", "shared"), { recursive: true });
  await cp(path.join(experimentRoot, "reference", "workspace-package.json"), path.join(workspace, "package.json"));
  await cp(path.join(experimentRoot, "reference", "workspace-tsconfig.json"), path.join(workspace, "tsconfig.json"));
  await cp(path.join(experimentRoot, "reference", "workspace-gitignore"), path.join(workspace, ".gitignore"));
  await cp(path.join(experimentRoot, "reference", "visible-tests"), path.join(workspace, "tests"), { recursive: true });
  if (includeDependencies) await cp(path.join(experimentRoot, "node_modules"), path.join(workspace, "node_modules"), { recursive: true });
  if (condition === "C") {
    const packageFile = path.join(workspace, "package.json");
    const packageData = JSON.parse(await readFile(packageFile, "utf8"));
    packageData.scripts["architecture:check"] = "npm run build --silent && node dist/reference/conditions/application/tools/context.js check";
    packageData.scripts.impact = "npm run build --silent && node dist/reference/conditions/application/tools/context.js impact";
    packageData.scripts.check = "npm run build && npm test && npm run architecture:check";
    await writeFile(packageFile, JSON.stringify(packageData, null, 2) + "\n");
  }
  if (taskId) await prepareTaskState(workspace, condition, taskId, t07Variant);
  const index = path.join(workspace, "reference", "conditions", "application", "src", "index.ts");
  if (!(await stat(index)).isFile()) throw new Error("application public entry point missing");
  await assertNoLeakage(workspace);
  await execFile("git", ["init", "-b", "main"], { cwd: workspace });
  await execFile("git", ["add", "."], { cwd: workspace });
  await execFile("git", ["-c", "user.name=Experiment Runner", "-c", "user.email=runner@local.invalid", "commit", "-m", "task starting state"], {
    cwd: workspace,
    env: { ...process.env, GIT_AUTHOR_DATE: "2026-01-01T00:00:00Z", GIT_COMMITTER_DATE: "2026-01-01T00:00:00Z" }
  });
  await writeFile(path.join(workspace, ".workspace-id"), `${randomUUID()}\n`);
  return workspace;
}

async function prepareTaskState(workspace: string, condition: ConditionId, taskId: string, t07Variant: string): Promise<void> {
  const root = path.join(workspace, "reference", "conditions", "application", "src");
  const orderFile = condition === "A" ? path.join(root, "order-service.ts") : condition === "B" ? path.join(root, "contexts", "orders", "orders.ts") : path.join(root, "contexts", "orders", "internal", "orders.ts");
  const paymentFile = condition === "A" ? path.join(root, "order-service.ts") : condition === "B" ? path.join(root, "contexts", "payments", "payments.ts") : path.join(root, "contexts", "payments", "internal", "payments.ts");
  const workflowFile = condition === "A" ? path.join(root, "order-service.ts") : condition === "B" ? path.join(root, "cancellation-workflow.ts") : path.join(root, "contexts", "cancellation-workflow", "internal", "workflow.ts");

  if (taskId === "T01" || taskId === "T02") {
    await replaceFirst(orderFile, 'order.status === "fulfillment-started" || order.status === "shipped"', 'order.status === "confirmed" || order.status === "fulfillment-started" || order.status === "shipped"', condition !== "C");
    if (condition === "C") await replaceFirst(orderFile, 'value.status === "fulfillment-started" || value.status === "shipped"', 'value.status === "confirmed" || value.status === "fulfillment-started" || value.status === "shipped"');
  }
  if (taskId === "T03" || taskId === "T04") {
    if (condition === "A") await replaceFirst(paymentFile, 'obligation.status = "pending";\n      obligation.lastError', 'obligation.status = "submitted";\n      obligation.lastError');
    else await replaceFirst(paymentFile, 'value.status = "pending"; value.lastError', 'value.status = "submitted"; value.lastError');
  }
  if (taskId === "T04") {
    const extension = condition === "C" ? "json" : "log";
    await mkdir(path.join(workspace, "evidence"), { recursive: true });
    await cp(path.join(experimentRoot, "research", "private", "fixtures", `T04-${condition}.${extension}`), path.join(workspace, "evidence", `runtime-evidence.${extension}`));
  }
  if (taskId === "T05") {
    const contract = path.join(workspace, "reference", "shared", "contracts.ts");
    await replaceFirst(contract, "outcome: CancellationOutcome;", "outcome?: CancellationOutcome;");
    if (condition === "A") {
      await replaceFirst(workflowFile, 'let outcome: CancellationResult["outcome"]', 'let outcome: NonNullable<CancellationResult["outcome"]>');
      await replaceFirst(workflowFile, 'private notify(orderId: string, outcome: CancellationResult["outcome"])', 'private notify(orderId: string, outcome: NonNullable<CancellationResult["outcome"]>)');
    }
  }
  if (taskId === "T07") {
    if (condition === "A") await replaceFirst(workflowFile, 'if (completed) this.notify(id, "completed");', 'if (completed) { /* notification update omitted */ }');
    else if (condition === "B") await replaceFirst(workflowFile, 'if (value?.status === "submitted") this.notifications.cancellation(id, "completed");', 'if (value?.status === "submitted") { /* notification update omitted */ }');
    else await replaceFirst(workflowFile, 'if (value?.status === "submitted") this.notifications.record(id, "completed");', 'if (value?.status === "submitted") { /* notification update omitted */ }');
    if (condition === "C" && t07Variant !== "clean") {
      const map = path.join(workspace, "reference", "conditions", "application", ".context", "repo-map.json");
      const data = JSON.parse(await readFile(map, "utf8"));
      if (t07Variant === "declared-unverified") {
        const declaration = path.join(workspace, "reference", "conditions", "application", ".context", "notification-impact.declared.json");
        await writeFile(declaration, JSON.stringify({ target: "cancellation-outcome", consumers: [], provenance: { origin: "declared", assurance: "unverified" } }, null, 2) + "\n");
      } else if (t07Variant === "verified-failing") {
        data.verification = { status: "failing", check: "context-index-consistency" };
      } else if (t07Variant === "generated-stale") {
        data.contexts = data.contexts.filter((name: string) => name !== "notifications");
        data.freshness = { status: "stale", expectedSourceDigest: "outdated" };
      } else if (t07Variant === "accurate-incomplete") {
        data.completeness = { status: "partial", unknown: ["external notification consumers"] };
      } else if (t07Variant === "conflicting-sources") {
        data.conflict = { status: "unresolved", source: "notification-consumer-index", claims: [] };
      } else {
        throw new Error(`unknown T07 variant: ${t07Variant}`);
      }
      await writeFile(map, JSON.stringify(data, null, 2) + "\n");
    }
  }
}

async function replaceFirst(file: string, before: string, after: string, required = true): Promise<void> {
  const content = await readFile(file, "utf8");
  if (!content.includes(before)) {
    if (required) throw new Error(`task mutation anchor missing: ${file}: ${before}`);
    return;
  }
  await writeFile(file, content.replace(before, after));
}
