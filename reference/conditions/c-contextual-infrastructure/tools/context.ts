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
  process.stdout.write(`${JSON.stringify({ status: "valid", contexts, source_digest: digest(JSON.stringify(manifests)) }, null, 2)}\n`);
} else if (command === "impact") {
  const target = process.argv[3] ?? "cancellation";
  const result = {
    target,
    known: { owner: "cancellation-workflow", consumers: ["notifications", "payments"], proofs: ["npm test", "npm run architecture:check"] },
    possible: ["external callers of ReferenceApplication"],
    unknown: ["consumers outside this repository"],
    confidence: "medium"
  };
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else {
  throw new Error("usage: context check|impact [target]");
}

function digest(value: string): string { return createHash("sha256").update(value).digest("hex"); }
