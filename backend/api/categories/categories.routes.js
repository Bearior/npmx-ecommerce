const express = require("express");
const router = express.Router();
const handler = require("./categories.handler");

router.get("/", handler.getCategories);
router.get("/tree", handler.getCategoryTree);
router.get("/:slug", handler.getCategoryBySlug);
router.get("/:slug/products", handler.getCategoryProducts);

module.exports = router;
