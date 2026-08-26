import type {
  CancellationResult,
  Notification,
  Order,
  ReferenceApplication,
  RefundObligation,
  RefundProvider,
} from "../../../shared/contracts.js";
import { Repository } from "./repository.js";

export class OrderService implements ReferenceApplication {
  constructor(private readonly repo: Repository, private readonly provider: RefundProvider) {}

  async createOrder(input: { id: string; paid?: boolean }): Promise<Order> {
    const order: Order = { id: input.id, paid: input.paid ?? false, status: "confirmed" };
    this.repo.orders.set(order.id, order);
    return { ...order };
  }

  async beginFulfillment(id: string): Promise<Order> {
    const order = this.repo.order(id);
    if (order.status !== "confirmed") throw new Error("invalid_order_transition");
    order.status = "fulfillment-started";
    return { ...order };
  }

  async markPaid(id: string): Promise<Order> {
    const order = this.repo.order(id);
    order.paid = true;
    return { ...order };
  }

  async cancelOrder(id: string): Promise<CancellationResult> {
    const order = this.repo.order(id);
    if (order.status === "fulfillment-started" || order.status === "shipped") {
      throw new Error("order_not_cancellable");
    }
    if (order.status === "cancelled") {
      return { cancelled: true, outcome: this.repo.refunds.get(id)?.status === "pending" ? "accepted-async" : "completed" };
    }
    order.status = "cancelled";
    let outcome: CancellationResult["outcome"] = "completed";
    if (order.paid) {
      const obligation = this.repo.refunds.get(id) ?? { orderId: id, status: "pending" as const, attempts: 0 };
      this.repo.refunds.set(id, obligation);
      outcome = (await this.submitRefund(obligation)) ? "completed" : "accepted-async";
    }
    this.notify(id, outcome);
    return { cancelled: true, outcome };
  }

  async retryRefund(id: string): Promise<RefundObligation | undefined> {
    const obligation = this.repo.refunds.get(id);
    if (!obligation || obligation.status === "submitted") return obligation ? { ...obligation } : undefined;
    const completed = await this.submitRefund(obligation);
    if (completed) this.notify(id, "completed");
    return { ...obligation };
  }

  async getOrder(id: string): Promise<Order | undefined> { const value = this.repo.orders.get(id); return value ? { ...value } : undefined; }
  async getRefund(id: string): Promise<RefundObligation | undefined> { const value = this.repo.refunds.get(id); return value ? { ...value } : undefined; }
  async getNotifications(id: string): Promise<Notification[]> { return this.repo.notifications.filter((n) => n.orderId === id).map((n) => ({ ...n })); }

  private async submitRefund(obligation: RefundObligation): Promise<boolean> {
    obligation.attempts += 1;
    try {
      await this.provider.requestRefund(obligation.orderId);
      obligation.status = "submitted";
      delete obligation.lastError;
      return true;
    } catch (error) {
      obligation.status = "pending";
      obligation.lastError = error instanceof Error ? error.message : "refund_failed";
      return false;
    }
  }

  private notify(orderId: string, outcome: CancellationResult["outcome"]): void {
    this.repo.notifications.push({ orderId, outcome });
  }
}

