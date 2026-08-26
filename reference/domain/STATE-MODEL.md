# State Model

Orders move through `confirmed -> fulfillment-started -> shipped`. A confirmed
order may transition to `cancelled`; later fulfillment states may not.

Paid cancellation creates a refund obligation in `pending`. Successful provider
acceptance moves it to `submitted`. Transient failure leaves it `pending` with a
recorded attempt count and diagnostic reason.

