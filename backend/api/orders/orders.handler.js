const handler = {
  getOrders: require("./crud/getOrders.v1"),
  getOrderById: require("./crud/getOrderById.v1"),
  createOrder: require("./crud/createOrder.v1"),
  cancelOrder: require("./crud/cancelOrder.v1"),
};

module.exports = handler;
