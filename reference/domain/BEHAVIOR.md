# Canonical Behavior

The reference application manages orders, payment refund obligations, and
customer cancellation notifications.

An order can be cancelled until fulfillment begins. Cancelling a paid order
must durably create a refund obligation. Failure to submit a refund immediately
must leave that obligation pending and retryable; it must never silently vanish.
Repeated cancellation and refund processing are idempotent.

Cancellation results are externally represented as either completed or accepted
for asynchronous completion. Existing callers that only inspect `cancelled`
remain compatible.

