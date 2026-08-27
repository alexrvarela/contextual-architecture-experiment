import type { CancellationOutcome, Notification } from "../../../../../../shared/contracts.js";
import type { NotificationsCapability } from "../public.js";
export class Notifications implements NotificationsCapability { private readonly values: Notification[] = []; record(orderId: string, outcome: CancellationOutcome): void { this.values.push({ orderId, outcome }); } forOrder(orderId: string): Notification[] { return this.values.filter((value) => value.orderId === orderId).map((value) => ({ ...value })); } }

