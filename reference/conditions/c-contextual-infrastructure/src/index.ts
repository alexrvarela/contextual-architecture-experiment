import type { ReferenceApplication, RefundProvider } from "../../../shared/contracts.js";
import { CancellationWorkflow } from "./contexts/cancellation-workflow/internal/workflow.js";
import { Notifications } from "./contexts/notifications/internal/notifications.js";
import { Orders } from "./contexts/orders/internal/orders.js";
import { Payments } from "./contexts/payments/internal/payments.js";
export function createApplication(provider: RefundProvider): ReferenceApplication { return new CancellationWorkflow(new Orders(), new Payments(provider), new Notifications()); }

