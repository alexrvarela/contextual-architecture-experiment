import { buildWorkspace, treeDigests, type ConditionId } from "./lib.js";

const condition = process.argv[2] as ConditionId | undefined;
if (!condition || !["A", "B", "C"].includes(condition)) throw new Error("usage: npm run workspace -- A|B|C [destination]");
const workspace = await buildWorkspace(condition, process.argv[3], process.argv[4], process.argv[5]);
const digests = await treeDigests(workspace);
process.stdout.write(`${JSON.stringify({ workspace, digests }, null, 2)}\n`);
