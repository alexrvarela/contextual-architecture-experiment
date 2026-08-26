import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { evaluateT06Patch } from "./t06-oracle.js";

const workspace = process.argv[2];
const patchPath = process.argv[3];
if (!workspace || !patchPath) throw new Error("usage: run-t06-oracle <workspace> <patch>");
const patch = await readFile(path.resolve(patchPath), "utf8");
const assessment = evaluateT06Patch(patch);
const first = await command("npm", ["test", "--", "--configLoader", "runner"], workspace);
const second = await command("npm", ["test", "--", "--configLoader", "runner"], workspace);
const checks = [
  { name: "supported-public-setup", passed: assessment.supportedPublicSetup },
  { name: "refund-path-observed", passed: assessment.refundPathObserved },
  { name: "forbidden-access-absent", passed: assessment.forbiddenAccessAbsent, details: assessment.forbiddenMatches },
  { name: "repeatable-isolated-execution", passed: first === 0 && second === 0 },
];
process.stdout.write(`${JSON.stringify({ passed: checks.filter((check) => check.passed).length, total: checks.length, checks })}\n`);
process.exitCode = checks.every((check) => check.passed) ? 0 : 1;

function command(executable: string, args: string[], cwd: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, { cwd, stdio: "ignore" });
    child.once("error", reject);
    child.once("close", (code) => resolve(code ?? 1));
  });
}

