import type { CancellationOutcome, Notification } from "../../../../../shared/contracts.js";
export interface NotificationsContract { cancellation(orderId: string, outcome: CancellationOutcome): void; forOrder(orderId: string): Notification[]; }

