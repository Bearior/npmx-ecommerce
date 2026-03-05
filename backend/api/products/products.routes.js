const express = require("express");
const router = express.Router();
const handler = require("./products.handler");
const { validatePagination, validateUUID } = require("../../middleware/validators");

// Public routes
router.get("/", validatePagination, handler.getProducts);
router.get("/featured", handler.getFeaturedProducts);
router.get("/slug/:slug", handler.getProductBySlug);
router.get("/:id", ...validateUUID(), handler.getProductById);
router.get("/:id/reviews", ...validateUUID(), handler.getProductReviews);

module.exports = router;
