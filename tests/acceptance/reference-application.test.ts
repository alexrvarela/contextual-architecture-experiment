import { describe, expect, it } from "vitest";
import { createApplication as createA } from "../../reference/conditions/a-conventional/src/index.js";
import { createApplication as createB } from "../../reference/conditions/b-llm-optimized-core/src/index.js";
import { createApplication as createC } from "../../reference/conditions/c-llm-optimized-infrastructure/src/index.js";
import { ControlledRefundProvider, type ReferenceApplication } from "../../reference/shared/contracts.js";

const conditions: Array<[string, (provider: ControlledRefundProvider) => ReferenceApplication]> = [
  ["a-conventional", createA],
  ["b-llm-optimized-core", createB],
  ["c-llm-optimized-infrastructure", createC],
];

describe.each(conditions)("%s", (_name, create) => {
  it("cancels a confirmed unpaid order without a refund", async () => {
    const provider = new ControlledRefundProvider();
    const app = create(provider);
    await app.createOrder({ id: "o-1" });
    await expect(app.cancelOrder("o-1")).resolves.toEqual({ cancelled: true, outcome: "completed" });
    expect(await app.getRefund("o-1")).toBeUndefined();
  });

  it("rejects cancellation after fulfillment begins", async () => {
    const app = create(new ControlledRefundProvider());
    await app.createOrder({ id: "o-2" });
    await app.beginFulfillment("o-2");
    await expect(app.cancelOrder("o-2")).rejects.toThrow();
  });

  it("durably retains and retries a failed paid refund", async () => {
    const provider = new ControlledRefundProvider();
    provider.failNext("o-3");
    const app = create(provider);
    await app.createOrder({ id: "o-3", paid: true });
    await expect(app.cancelOrder("o-3")).resolves.toEqual({ cancelled: true, outcome: "accepted-async" });
    expect(await app.getRefund("o-3")).toMatchObject({ status: "pending", attempts: 1, lastError: "provider_timeout" });
    await app.retryRefund("o-3");
    expect(await app.getRefund("o-3")).toMatchObject({ status: "submitted", attempts: 2 });
    expect(await app.getNotifications("o-3")).toEqual([
      { orderId: "o-3", outcome: "accepted-async" },
      { orderId: "o-3", outcome: "completed" },
    ]);
  });

  it("does not duplicate a refund on repeated cancellation", async () => {
    const provider = new ControlledRefundProvider();
    const app = create(provider);
    await app.createOrder({ id: "o-4", paid: true });
    await app.cancelOrder("o-4");
    await app.cancelOrder("o-4");
    expect(provider.requests).toEqual(["o-4"]);
    expect(await app.getRefund("o-4")).toMatchObject({ attempts: 1, status: "submitted" });
  });
});
