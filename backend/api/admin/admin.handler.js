const handler = {
  // Products
  getProducts: require("./crud/getProducts.v1"),
  getProductById: require("./crud/getProductById.v1"),
  createProduct: require("./crud/createProduct.v1"),
  updateProduct: require("./crud/updateProduct.v1"),
  deleteProduct: require("./crud/deleteProduct.v1"),
  // Categories
  getCategories: require("./crud/getCategories.v1"),
  createCategory: require("./crud/createCategory.v1"),
  updateCategory: require("./crud/updateCategory.v1"),
  deleteCategory: require("./crud/deleteCategory.v1"),
  // Orders
  getOrders: require("./crud/getOrders.v1"),
  getOrderById: require("./crud/getOrderById.v1"),
  updateOrderStatus: require("./crud/updateOrderStatus.v1"),
  // Users
  getUsers: require("./crud/getUsers.v1"),
  updateUserRole: require("./crud/updateUserRole.v1"),
};

module.exports = handler;
