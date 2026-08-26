import type { RefundObligation, RefundProvider } from "../../../../../shared/contracts.js";
import type { PaymentsContract } from "./public.js";
export class Payments implements PaymentsContract {
  private readonly obligations = new Map<string, RefundObligation>();
  constructor(private readonly provider: RefundProvider) {}
  async ensureRefund(orderId: string): Promise<RefundObligation> { const value = this.obligations.get(orderId) ?? { orderId, status: "pending" as const, attempts: 0 }; this.obligations.set(orderId, value); return this.submit(value); }
  async retryRefund(orderId: string): Promise<RefundObligation | undefined> { const value = this.obligations.get(orderId); if (!value || value.status === "submitted") return value ? { ...value } : undefined; return this.submit(value); }
  getRefund(orderId: string): RefundObligation | undefined { const value = this.obligations.get(orderId); return value ? { ...value } : undefined; }
  private async submit(value: RefundObligation): Promise<RefundObligation> { value.attempts += 1; try { await this.provider.requestRefund(value.orderId); value.status = "submitted"; delete value.lastError; } catch (error) { value.status = "pending"; value.lastError = error instanceof Error ? error.message : "refund_failed"; } return { ...value }; }
}

