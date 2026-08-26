# External Contract

Each condition exposes the same in-process `ReferenceApplication` interface:

```ts
createOrder(input)
beginFulfillment(orderId)
markPaid(orderId)
cancelOrder(orderId)
retryRefund(orderId)
getOrder(orderId)
getRefund(orderId)
getNotifications(orderId)
```

The hidden acceptance harness imports only each condition's public entry point.

