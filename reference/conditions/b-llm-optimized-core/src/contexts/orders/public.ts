import type { Order } from "../../../../../shared/contracts.js";

export interface OrdersContract {
  create(input: { id: string; paid?: boolean }): Order;
  beginFulfillment(id: string): Order;
  markPaid(id: string): Order;
  cancel(id: string): Order;
  get(id: string): Order | undefined;
}

