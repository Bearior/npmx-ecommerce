const express = require("express");
const router = express.Router();
const cartRoutes = require("./cart.routes");

router.use("/", cartRoutes);

module.exports = router;
