import type { ReferenceApplication, RefundProvider } from "../../../shared/contracts.js";
import { OrderService } from "./order-service.js";
import { Repository } from "./repository.js";

export function createApplication(provider: RefundProvider): ReferenceApplication {
  return new OrderService(new Repository(), provider);
}

