import type { CancellationOutcome, Notification } from "../../../../../shared/contracts.js";
export interface NotificationsCapability { record(orderId: string, outcome: CancellationOutcome): void; forOrder(orderId: string): Notification[]; }

