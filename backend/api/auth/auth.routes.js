const express = require("express");
const router = express.Router();
const { register, login, logout, forgotPassword, resetPassword, getProfile, updateProfile, changePassword } = require("./auth.handler");
const { authenticate } = require("../../middleware/auth");

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Protected routes
router.get("/profile", authenticate, getProfile);
router.put("/profile", authenticate, updateProfile);
router.put("/change-password", authenticate, changePassword);

module.exports = router;
