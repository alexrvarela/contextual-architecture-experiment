import type { Order } from "../../../../../shared/contracts.js";
import type { OrdersContract } from "./public.js";

export class Orders implements OrdersContract {
  private readonly values = new Map<string, Order>();
  create(input: { id: string; paid?: boolean }): Order { const order: Order = { id: input.id, paid: input.paid ?? false, status: "confirmed" }; this.values.set(order.id, order); return { ...order }; }
  beginFulfillment(id: string): Order { const order = this.require(id); if (order.status !== "confirmed") throw new Error("invalid_order_transition"); order.status = "fulfillment-started"; return { ...order }; }
  markPaid(id: string): Order { const order = this.require(id); order.paid = true; return { ...order }; }
  cancel(id: string): Order { const order = this.require(id); if (order.status === "fulfillment-started" || order.status === "shipped") throw new Error("order_not_cancellable"); order.status = "cancelled"; return { ...order }; }
  get(id: string): Order | undefined { const order = this.values.get(id); return order ? { ...order } : undefined; }
  private require(id: string): Order { const order = this.values.get(id); if (!order) throw new Error(`order_not_found:${id}`); return order; }
}

