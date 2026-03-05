const express = require("express");
const router = express.Router();
const handler = require("./cart.handler");
const { authenticate } = require("../../middleware/auth");
const { validateCartItem, validateUUID } = require("../../middleware/validators");

// All cart routes require authentication
router.use(authenticate);

router.get("/", handler.getCart);
router.post("/items", validateCartItem, handler.addItem);
router.put("/items/:id", ...validateUUID(), handler.updateItem);
router.delete("/items/:id", ...validateUUID(), handler.removeItem);
router.delete("/", handler.clearCart);

module.exports = router;
