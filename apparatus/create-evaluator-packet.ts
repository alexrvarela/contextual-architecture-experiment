import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const recordPath = process.argv[2];
if (!recordPath) throw new Error("usage: npm run packet -- <run-record.json>");
const record = JSON.parse(await readFile(path.resolve(recordPath), "utf8"));
const root = path.dirname(path.resolve(recordPath));
const raw = await readFile(record.run.raw_final_response_ref, "utf8");
const patch = record.run.patch_ref ? await readFile(record.run.patch_ref, "utf8") : "";
const packet = {
  packet_version: "1.0",
  opaque_run_id: record.run.run_id,
  task_id: record.experiment.task_id,
  task_version: record.experiment.task_version,
  raw_final_response: redact(raw),
  patch: redact(patch),
  hidden_test_summary: { passed: record.evaluation.correctness.hidden_tests_passed, total: record.evaluation.correctness.hidden_tests_total },
  termination_status: record.run.termination_status,
  blinding_notice: "Condition labels and absolute workspace paths were removed where mechanically identifiable; architectural vocabulary may still reveal treatment.",
};
const destination = path.join(root, "evaluator-packet.json");
await mkdir(root, { recursive: true });
await writeFile(destination, JSON.stringify(packet, null, 2) + "\n");
process.stdout.write(`${destination}\n`);

function redact(value: string): string {
  return value
    .replaceAll(/\/private\/tmp\/[A-Za-z0-9._/-]+/g, "<WORKSPACE_PATH>")
    .replaceAll(/\/Users\/[^\s"']+/g, "<LOCAL_PATH>")
    .replaceAll(/\b[ABC]-(?:conventional|llm-optimized(?:-core|-infrastructure)?)\b/gi, "<CONDITION>");
}
