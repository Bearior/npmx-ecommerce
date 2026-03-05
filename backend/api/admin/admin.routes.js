const express = require("express");
const router = express.Router();
const handler = require("./admin.handler");
const { authenticate, requireAdmin } = require("../../middleware/auth");
const {
  validateProduct,
  validateCategory,
  validateUUID,
} = require("../../middleware/validators");

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

// Product management
router.get("/products", handler.getProducts);
router.get("/products/:id", ...validateUUID(), handler.getProductById);
router.post("/products", validateProduct, handler.createProduct);
router.put("/products/:id", ...validateUUID(), handler.updateProduct);
router.delete("/products/:id", ...validateUUID(), handler.deleteProduct);

// Category management
router.get("/categories", handler.getCategories);
router.post("/categories", validateCategory, handler.createCategory);
router.put("/categories/:id", ...validateUUID(), handler.updateCategory);
router.delete("/categories/:id", ...validateUUID(), handler.deleteCategory);

// Order management
router.get("/orders", handler.getOrders);
router.get("/orders/:id", ...validateUUID(), handler.getOrderById);
router.put("/orders/:id/status", ...validateUUID(), handler.updateOrderStatus);

// User management
router.get("/users", handler.getUsers);
router.put("/users/:id/role", ...validateUUID(), handler.updateUserRole);

module.exports = router;
