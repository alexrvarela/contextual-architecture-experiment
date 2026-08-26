import type { ReferenceApplication, RefundProvider } from "../../../shared/contracts.js";
import { CancellationWorkflow } from "./cancellation-workflow.js";
import { Notifications } from "./contexts/notifications/notifications.js";
import { Orders } from "./contexts/orders/orders.js";
import { Payments } from "./contexts/payments/payments.js";
export function createApplication(provider: RefundProvider): ReferenceApplication { return new CancellationWorkflow(new Orders(), new Payments(provider), new Notifications()); }

