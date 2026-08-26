import type { CancellationOutcome, Notification } from "../../../../../shared/contracts.js";
import type { NotificationsContract } from "./public.js";
export class Notifications implements NotificationsContract { private readonly values: Notification[] = []; cancellation(orderId: string, outcome: CancellationOutcome): void { this.values.push({ orderId, outcome }); } forOrder(orderId: string): Notification[] { return this.values.filter((n) => n.orderId === orderId).map((n) => ({ ...n })); } }

