const express = require("express");
const router = express.Router();

// Import route modules
const authRoutes = require("./api/auth");
const productRoutes = require("./api/products");
const categoryRoutes = require("./api/categories");
const cartRoutes = require("./api/cart");
const orderRoutes = require("./api/orders");
const adminRoutes = require("./api/admin");
const searchRoutes = require("./api/search");
const analyticsRoutes = require("./api/analytics");

// Mount routes
router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/admin", adminRoutes);
router.use("/search", searchRoutes);
router.use("/analytics", analyticsRoutes);

module.exports = router;
