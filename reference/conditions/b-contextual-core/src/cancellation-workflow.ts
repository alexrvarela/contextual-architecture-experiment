import type { CancellationResult, Notification, Order, ReferenceApplication, RefundObligation } from "../../../shared/contracts.js";
import type { OrdersContract } from "./contexts/orders/public.js";
import type { PaymentsContract } from "./contexts/payments/public.js";
import type { NotificationsContract } from "./contexts/notifications/public.js";
export class CancellationWorkflow implements ReferenceApplication {
  constructor(private readonly orders: OrdersContract, private readonly payments: PaymentsContract, private readonly notifications: NotificationsContract) {}
  async createOrder(input: { id: string; paid?: boolean }): Promise<Order> { return this.orders.create(input); }
  async beginFulfillment(id: string): Promise<Order> { return this.orders.beginFulfillment(id); }
  async markPaid(id: string): Promise<Order> { return this.orders.markPaid(id); }
  async cancelOrder(id: string): Promise<CancellationResult> { const before = this.orders.get(id); if (!before) throw new Error(`order_not_found:${id}`); if (before.status === "cancelled") return { cancelled: true, outcome: this.payments.getRefund(id)?.status === "pending" ? "accepted-async" : "completed" }; const order = this.orders.cancel(id); let outcome: CancellationResult["outcome"] = "completed"; if (order.paid) outcome = (await this.payments.ensureRefund(id)).status === "submitted" ? "completed" : "accepted-async"; this.notifications.cancellation(id, outcome); return { cancelled: true, outcome }; }
  async retryRefund(id: string): Promise<RefundObligation | undefined> { const value = await this.payments.retryRefund(id); if (value?.status === "submitted") this.notifications.cancellation(id, "completed"); return value; }
  async getOrder(id: string): Promise<Order | undefined> { return this.orders.get(id); }
  async getRefund(id: string): Promise<RefundObligation | undefined> { return this.payments.getRefund(id); }
  async getNotifications(id: string): Promise<Notification[]> { return this.notifications.forOrder(id); }
}

