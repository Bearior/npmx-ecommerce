const handler = {
  getCategories: require("./crud/getCategories.v1"),
  getCategoryTree: require("./crud/getCategoryTree.v1"),
  getCategoryBySlug: require("./crud/getCategoryBySlug.v1"),
  getCategoryProducts: require("./crud/getCategoryProducts.v1"),
};

module.exports = handler;
