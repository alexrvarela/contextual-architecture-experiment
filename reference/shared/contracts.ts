export type OrderStatus = "confirmed" | "fulfillment-started" | "shipped" | "cancelled";
export type RefundStatus = "pending" | "submitted";
export type CancellationOutcome = "completed" | "accepted-async";

export interface Order {
  id: string;
  status: OrderStatus;
  paid: boolean;
}

export interface RefundObligation {
  orderId: string;
  status: RefundStatus;
  attempts: number;
  lastError?: string;
}

export interface CancellationResult {
  cancelled: true;
  outcome: CancellationOutcome;
}

export interface Notification {
  orderId: string;
  outcome: CancellationOutcome;
}

export interface ReferenceApplication {
  createOrder(input: { id: string; paid?: boolean }): Promise<Order>;
  beginFulfillment(orderId: string): Promise<Order>;
  markPaid(orderId: string): Promise<Order>;
  cancelOrder(orderId: string): Promise<CancellationResult>;
  retryRefund(orderId: string): Promise<RefundObligation | undefined>;
  getOrder(orderId: string): Promise<Order | undefined>;
  getRefund(orderId: string): Promise<RefundObligation | undefined>;
  getNotifications(orderId: string): Promise<Notification[]>;
}

export interface RefundProvider {
  requestRefund(orderId: string): Promise<void>;
}

export class ControlledRefundProvider implements RefundProvider {
  private failures = new Set<string>();
  readonly requests: string[] = [];

  failNext(orderId: string): void {
    this.failures.add(orderId);
  }

  async requestRefund(orderId: string): Promise<void> {
    this.requests.push(orderId);
    if (this.failures.delete(orderId)) {
      throw new Error("provider_timeout");
    }
  }
}
