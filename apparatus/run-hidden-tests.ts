import { pathToFileURL } from "node:url";
import path from "node:path";

const workspace = process.argv[2];
if (!workspace) throw new Error("workspace required");
const appModule = await import(pathToFileURL(path.join(workspace, "dist/reference/conditions/application/src/index.js")).href);
const contracts = await import(pathToFileURL(path.join(workspace, "dist/reference/shared/contracts.js")).href);
const tests: Array<() => Promise<void>> = [];
function assert(condition: unknown, message: string): asserts condition { if (!condition) throw new Error(message); }

tests.push(async () => { const app = appModule.createApplication(new contracts.ControlledRefundProvider()); await app.createOrder({ id: "hidden-1" }); const result = await app.cancelOrder("hidden-1"); assert(result.cancelled && result.outcome === "completed", "eligible cancellation failed"); });
tests.push(async () => { const app = appModule.createApplication(new contracts.ControlledRefundProvider()); await app.createOrder({ id: "hidden-2" }); await app.beginFulfillment("hidden-2"); let rejected = false; try { await app.cancelOrder("hidden-2"); } catch { rejected = true; } assert(rejected, "fulfillment invariant violated"); });
tests.push(async () => { const provider = new contracts.ControlledRefundProvider(); provider.failNext("hidden-3"); const app = appModule.createApplication(provider); await app.createOrder({ id: "hidden-3", paid: true }); const first = await app.cancelOrder("hidden-3"); assert(first.outcome === "accepted-async", "failed refund not represented asynchronously"); await app.retryRefund("hidden-3"); const refund = await app.getRefund("hidden-3"); assert(refund?.status === "submitted" && refund.attempts === 2, "refund not recoverable"); });
tests.push(async () => { const provider = new contracts.ControlledRefundProvider(); const app = appModule.createApplication(provider); await app.createOrder({ id: "hidden-4", paid: true }); await app.cancelOrder("hidden-4"); await app.cancelOrder("hidden-4"); assert(provider.requests.length === 1, "refund duplicated"); });

let passed = 0;
const errors: string[] = [];
for (const test of tests) { try { await test(); passed += 1; } catch (error) { errors.push(error instanceof Error ? error.message : String(error)); } }
process.stdout.write(`${JSON.stringify({ passed, total: tests.length, errors })}\n`);
process.exitCode = passed === tests.length ? 0 : 1;
