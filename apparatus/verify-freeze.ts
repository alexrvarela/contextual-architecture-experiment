import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { artifactRecord, reconstructState, toolVersions } from "./freeze-lib.js";
import { experimentRoot } from "./lib.js";

const manifestPath = path.resolve(process.argv[2] ?? path.join(experimentRoot, "research", "freeze", "pilot-freeze.draft.json"));
const candidate: any = JSON.parse(await readFile(manifestPath, "utf8"));
const schema = JSON.parse(await readFile(path.join(experimentRoot, "research", "freeze", "pilot-freeze.schema.json"), "utf8"));
const Ajv2020 = Ajv2020Module.default;
const addFormats = addFormatsModule.default;
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
if (!validate(candidate)) throw new Error(ajv.errorsText(validate.errors, { separator: "\n" }));
const manifest: any = candidate;
if (manifest.status === "draft" && manifest.formal_runs_allowed) throw new Error("draft manifest cannot authorize formal runs");
if (manifest.status === "frozen") {
  if (!manifest.formal_runs_allowed) throw new Error("frozen manifest must explicitly authorize formal runs");
  if (Object.values(manifest.approvals).some((approval: unknown) => (approval as { status: string }).status !== "approved")) throw new Error("all freeze approvals must be approved");
  if (Object.values(manifest.pilot_parameters).some((value) => value === null)) throw new Error("frozen pilot parameters must be resolved");
}

const failures: string[] = [];
for (const expected of manifest.artifacts) {
  const actual = await artifactRecord(expected.path);
  if (actual.kind !== expected.kind || actual.sha256 !== expected.sha256) failures.push(`artifact mismatch: ${expected.path}`);
}
for (const expected of manifest.starting_states) {
  const actual = await reconstructState(expected.condition, expected.task, expected.variant);
  if (actual.commit !== expected.commit || actual.tree !== expected.tree) failures.push(`starting state mismatch: ${expected.id}`);
}
const actualTools = await toolVersions();
for (const key of ["node", "npm", "codex"] as const) if (actualTools[key] !== manifest.tools[key]) failures.push(`tool version mismatch: ${key}`);
if (failures.length) throw new Error(failures.join("\n"));
process.stdout.write(`${JSON.stringify({ status: "verified", manifest: manifestPath, artifacts: manifest.artifacts.length, starting_states: manifest.starting_states.length, formal_runs_allowed: manifest.formal_runs_allowed }, null, 2)}\n`);
