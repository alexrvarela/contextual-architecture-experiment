import type { Notification, Order, RefundObligation } from "../../../shared/contracts.js";

export class Repository {
  readonly orders = new Map<string, Order>();
  readonly refunds = new Map<string, RefundObligation>();
  readonly notifications: Notification[] = [];

  order(id: string): Order {
    const value = this.orders.get(id);
    if (!value) throw new Error(`order_not_found:${id}`);
    return value;
  }
}

