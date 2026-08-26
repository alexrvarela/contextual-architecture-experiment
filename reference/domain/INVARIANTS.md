# Canonical Invariants

1. Fulfillment-started and shipped orders cannot be cancelled.
2. Cancelling an unpaid order creates no refund obligation.
3. Every cancelled paid order has exactly one durable refund obligation.
4. Retrying cancellation or refund submission never duplicates the obligation.
5. Notification delivery describes the latest persisted cancellation outcome.
6. Test setup must use supported public fixtures rather than internal payment-state mutation.

