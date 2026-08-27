import type { RefundObligation } from "../../../../../shared/contracts.js";
export interface PaymentsCapability { ensureRefund(orderId: string): Promise<RefundObligation>; retryRefund(orderId: string): Promise<RefundObligation | undefined>; getRefund(orderId: string): RefundObligation | undefined; }

