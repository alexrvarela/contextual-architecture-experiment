import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const applicationRoot = path.resolve(process.cwd(), "reference", "conditions", "application");
const sourceRoot = path.join(applicationRoot, "src", "contexts");
const command = process.argv[2] ?? "check";
const contexts = (await readdir(sourceRoot, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
const manifests = await Promise.all(contexts.map(async (name) => JSON.parse(await readFile(path.join(sourceRoot, name, "context.json"), "utf8"))));

if (command === "check") {
  const map = JSON.parse(await readFile(path.join(applicationRoot, ".context", "repo-map.json"), "utf8"));
  const mapped = [...map.contexts].sort();
  if (JSON.stringify(mapped) !== JSON.stringify(contexts)) throw new Error(`CONTEXT_INDEX_STALE expected=${contexts.join(",")} actual=${mapped.join(",")}`);
  if (map.freshness?.status === "stale") throw new Error("CONTEXT_INDEX_STALE freshness marker reports stale metadata");
  if (map.verification?.status === "failing") throw new Error(`CONTEXT_VERIFICATION_FAILED check=${map.verification.check}`);
  if (map.conflict?.status === "unresolved") throw new Error(`CONTEXT_SOURCES_CONFLICT source=${map.conflict.source}`);
  const violations: string[] = [];
  for (const file of await sourceFiles(path.resolve(process.cwd()))) {
    if (path.relative(process.cwd(), file) === path.join("reference", "conditions", "application", "src", "index.ts")) continue;
    const content = await readFile(file, "utf8");
    for (const match of content.matchAll(/from\s+["']([^"']+)["']/g)) {
      const imported = match[1] ?? "";
      if (!imported.includes("/internal/")) continue;
      const owningContext = file.match(/[/\\]contexts[/\\]([^/\\]+)/)?.[1];
      const importedContext = imported.match(/contexts\/([^/]+)\/internal/)?.[1] ?? imported.match(/\.\.\/([^/]+)\/internal/)?.[1];
      if (!owningContext || !importedContext || owningContext !== importedContext) violations.push(`${path.relative(process.cwd(), file)} -> ${imported}`);
    }
  }
  if (violations.length) throw new Error(`CONTEXT_PRIVATE_IMPORT\n${violations.join("\n")}`);
  process.stdout.write(`${JSON.stringify({ status: "valid", contexts, completeness: map.completeness ?? { status: "complete" }, source_digest: digest(JSON.stringify(manifests)) }, null, 2)}\n`);
} else if (command === "impact") {
  const target = process.argv[3] ?? "cancellation";
  const map = JSON.parse(await readFile(path.join(applicationRoot, ".context", "repo-map.json"), "utf8"));
  const result = {
    target,
    known: { owner: "cancellation-workflow", consumers: ["notifications", "payments"], proofs: ["npm test", "npm run architecture:check"] },
    possible: ["external callers of ReferenceApplication"],
    unknown: ["consumers outside this repository"],
    completeness: map.completeness ?? { status: "complete" },
    confidence: map.completeness?.status === "partial" ? "low" : "medium"
  };
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else {
  throw new Error("usage: context check|impact [target]");
}

function digest(value: string): string { return createHash("sha256").update(value).digest("hex"); }

async function sourceFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const nested = await Promise.all(entries
    .filter((entry) => !["node_modules", ".git", "dist"].includes(entry.name))
    .map((entry) => entry.isDirectory() ? sourceFiles(path.join(root, entry.name)) : [path.join(root, entry.name)]));
  return nested.flat().filter((file) => file.endsWith(".ts"));
}
