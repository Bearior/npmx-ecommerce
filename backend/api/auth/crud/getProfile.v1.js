const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/profile
 * @access  Protected
 */
module.exports = async (req, res) => {
  try {
    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", req.user.id)
      .single();

    if (error) {
      return res.status(404).json({ error: "Profile not found" });
    }

    res.json({ profile });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
};
