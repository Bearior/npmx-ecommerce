const handler = {
  getProducts: require("./crud/getProducts.v1"),
  getFeaturedProducts: require("./crud/getFeaturedProducts.v1"),
  getProductBySlug: require("./crud/getProductBySlug.v1"),
  getProductById: require("./crud/getProductById.v1"),
  getProductReviews: require("./crud/getProductReviews.v1"),
};

module.exports = handler;
