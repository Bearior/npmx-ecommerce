const { supabase } = require("../../../config/supabase");

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
      await supabase.auth.signOut();
    }
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ error: "Logout failed" });
  }
};
