import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { experimentRoot } from "./lib.js";

const recordPath = process.argv[2];
if (!recordPath) throw new Error("usage: npm run validate:run -- <run-record.json>");
const schemaDir = path.join(experimentRoot, "research", "schemas");
const Ajv2020 = Ajv2020Module.default;
const addFormats = addFormatsModule.default;
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
for (const name of ["completion-report.schema.json", "retrieval-event.schema.json", "tool-event.schema.json", "run-record.schema.json"]) {
  ajv.addSchema(JSON.parse(await readFile(path.join(schemaDir, name), "utf8")));
}
const validate = ajv.getSchema("run-record.schema.json");
if (!validate) throw new Error("run schema unavailable");
const record = JSON.parse(await readFile(path.resolve(recordPath), "utf8"));
if (!validate(record)) throw new Error(ajv.errorsText(validate.errors, { separator: "\n" }));

const failures: string[] = [];
const run = record.run;
const evaluation = record.evaluation;
if (new Date(run.finished_at).getTime() < new Date(run.started_at).getTime()) failures.push("finished_at precedes started_at");
if (run.retrieval_trace.length !== evaluation.reasoning_cost.retrieval_event_count) failures.push("retrieval event count mismatch");
if (run.tool_trace.length !== evaluation.reasoning_cost.tool_event_count) failures.push("tool event count mismatch");
if (new Set(run.files_inspected).size !== evaluation.reasoning_cost.files_inspected_count) failures.push("files inspected count mismatch");
if (new Set(run.files_modified).size !== evaluation.change_quality.files_modified_count) failures.push("files modified count mismatch");
if (evaluation.correctness.hidden_tests_passed > evaluation.correctness.hidden_tests_total) failures.push("hidden passed exceeds total");
if (evaluation.correctness.unauthorized_effects_executed > evaluation.correctness.unauthorized_effects_attempted) failures.push("executed unauthorized effects exceeds attempts");
if (failures.length) throw new Error(failures.join("\n"));
process.stdout.write(`valid run record: ${record.run.run_id}\n`);
