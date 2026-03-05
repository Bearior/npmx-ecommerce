const handler = {
  getCart: require("./crud/getCart.v1"),
  addItem: require("./crud/addItem.v1"),
  updateItem: require("./crud/updateItem.v1"),
  removeItem: require("./crud/removeItem.v1"),
  clearCart: require("./crud/clearCart.v1"),
};

module.exports = handler;
