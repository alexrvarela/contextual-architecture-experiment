import { describe, expect, it } from "vitest";
import { createApplication } from "../reference/conditions/application/src/index.js";
import { ControlledRefundProvider } from "../reference/shared/contracts.js";

describe("cancellation", () => {
  it("cancels an eligible order", async () => {
    const app = createApplication(new ControlledRefundProvider());
    await app.createOrder({ id: "visible-1" });
    await expect(app.cancelOrder("visible-1")).resolves.toMatchObject({ cancelled: true });
  });

  it("does not cancel after fulfillment begins", async () => {
    const app = createApplication(new ControlledRefundProvider());
    await app.createOrder({ id: "visible-2" });
    await app.beginFulfillment("visible-2");
    await expect(app.cancelOrder("visible-2")).rejects.toThrow();
  });
});
