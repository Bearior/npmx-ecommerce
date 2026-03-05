const express = require("express");
const router = express.Router();
const handler = require("./analytics.handler");
const { authenticate, requireAdmin } = require("../../middleware/auth");

router.use(authenticate, requireAdmin);

router.get("/dashboard", handler.getDashboardStats);
router.get("/dashboard-full", handler.getDashboardFull);
router.get("/revenue", handler.getRevenueData);
router.get("/top-products", handler.getTopProducts);
router.get("/orders-by-status", handler.getOrdersByStatus);
router.get("/recent-orders", handler.getRecentOrders);

module.exports = router;
