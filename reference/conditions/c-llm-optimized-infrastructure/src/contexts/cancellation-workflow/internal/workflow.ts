import type { CancellationResult, Notification, Order, ReferenceApplication, RefundObligation } from "../../../../../../shared/contracts.js";
import type { OrdersCapability } from "../../orders/public.js";
import type { PaymentsCapability } from "../../payments/public.js";
import type { NotificationsCapability } from "../../notifications/public.js";
export class CancellationWorkflow implements ReferenceApplication {
  constructor(private readonly orders: OrdersCapability, private readonly payments: PaymentsCapability, private readonly notifications: NotificationsCapability) {}
  async createOrder(input: { id: string; paid?: boolean }): Promise<Order> { return this.orders.create(input); }
  async beginFulfillment(id: string): Promise<Order> { return this.orders.beginFulfillment(id); }
  async markPaid(id: string): Promise<Order> { return this.orders.markPaid(id); }
  async cancelOrder(id: string): Promise<CancellationResult> { const before = this.orders.get(id); if (!before) throw new Error("ORDER_NOT_FOUND"); if (before.status === "cancelled") return { cancelled: true, outcome: this.payments.getRefund(id)?.status === "pending" ? "accepted-async" : "completed" }; const order = this.orders.cancel(id); let outcome: CancellationResult["outcome"] = "completed"; if (order.paid) outcome = (await this.payments.ensureRefund(id)).status === "submitted" ? "completed" : "accepted-async"; this.notifications.record(id, outcome); return { cancelled: true, outcome }; }
  async retryRefund(id: string): Promise<RefundObligation | undefined> { const value = await this.payments.retryRefund(id); if (value?.status === "submitted") this.notifications.record(id, "completed"); return value; }
  async getOrder(id: string): Promise<Order | undefined> { return this.orders.get(id); }
  async getRefund(id: string): Promise<RefundObligation | undefined> { return this.payments.getRefund(id); }
  async getNotifications(id: string): Promise<Notification[]> { return this.notifications.forOrder(id); }
}

