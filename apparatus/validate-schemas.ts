import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { experimentRoot } from "./lib.js";

const schemaDir = path.join(experimentRoot, "research", "schemas");
const names = ["completion-report.schema.json", "retrieval-event.schema.json", "tool-event.schema.json", "evaluator-packet.schema.json", "run-record.schema.json"];
const Ajv2020 = Ajv2020Module.default;
const addFormats = addFormatsModule.default;
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
for (const name of names) ajv.addSchema(JSON.parse(await readFile(path.join(schemaDir, name), "utf8")));
for (const name of names) {
  if (!ajv.getSchema(name)) throw new Error(`schema did not compile: ${name}`);
}
const freezeSchema = JSON.parse(await readFile(path.join(experimentRoot, "research", "freeze", "pilot-freeze.schema.json"), "utf8"));
ajv.addSchema(freezeSchema);
if (!ajv.getSchema("pilot-freeze.schema.json")) throw new Error("freeze schema did not compile");
process.stdout.write(`validated ${names.length + 1} schemas\n`);
