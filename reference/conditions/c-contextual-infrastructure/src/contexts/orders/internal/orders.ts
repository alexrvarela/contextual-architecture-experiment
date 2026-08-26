import type { Order } from "../../../../../../shared/contracts.js";
import type { OrdersCapability } from "../public.js";
export class Orders implements OrdersCapability {
  private readonly values = new Map<string, Order>();
  create(input: { id: string; paid?: boolean }): Order { const value: Order = { id: input.id, paid: input.paid ?? false, status: "confirmed" }; this.values.set(value.id, value); return { ...value }; }
  beginFulfillment(id: string): Order { const value = this.require(id); if (value.status !== "confirmed") throw diagnostic("ORDERS_INVALID_TRANSITION", "orders", id); value.status = "fulfillment-started"; return { ...value }; }
  markPaid(id: string): Order { const value = this.require(id); value.paid = true; return { ...value }; }
  cancel(id: string): Order { const value = this.require(id); if (value.status === "fulfillment-started" || value.status === "shipped") throw diagnostic("ORDER_NOT_CANCELLABLE", "orders", id); value.status = "cancelled"; return { ...value }; }
  get(id: string): Order | undefined { const value = this.values.get(id); return value ? { ...value } : undefined; }
  private require(id: string): Order { const value = this.values.get(id); if (!value) throw diagnostic("ORDER_NOT_FOUND", "orders", id); return value; }
}
function diagnostic(code: string, context: string, orderId: string): Error { return Object.assign(new Error(code), { code, context, operation: "order-transition", orderId }); }

