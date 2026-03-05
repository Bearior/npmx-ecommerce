const express = require("express");
const router = express.Router();
const handler = require("./search.handler");

router.get("/", handler.searchProducts);
router.get("/suggestions", handler.getSuggestions);

module.exports = router;
