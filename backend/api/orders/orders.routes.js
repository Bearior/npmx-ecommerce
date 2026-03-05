const express = require("express");
const router = express.Router();
const handler = require("./orders.handler");
const { authenticate } = require("../../middleware/auth");
const { validateOrder, validateUUID } = require("../../middleware/validators");

router.use(authenticate);

router.get("/", handler.getOrders);
router.get("/:id", ...validateUUID(), handler.getOrderById);
router.post("/", validateOrder, handler.createOrder);
router.put("/:id/cancel", ...validateUUID(), handler.cancelOrder);

module.exports = router;
