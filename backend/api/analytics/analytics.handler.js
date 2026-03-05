const handler = {
  getDashboardStats: require("./crud/getDashboardStats.v1"),
  getDashboardFull: require("./crud/getDashboardFull.v1"),
  getRevenueData: require("./crud/getRevenueData.v1"),
  getTopProducts: require("./crud/getTopProducts.v1"),
  getOrdersByStatus: require("./crud/getOrdersByStatus.v1"),
  getRecentOrders: require("./crud/getRecentOrders.v1"),
};

module.exports = handler;
