const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Update current user profile
 * @route   PUT /api/auth/profile
 * @access  Protected
 */
module.exports = async (req, res) => {
  try {
    const { full_name, phone, avatar_url } = req.body;

    const updates = {};
    if (full_name !== undefined) updates.full_name = full_name;
    if (phone !== undefined) updates.phone = phone;
    if (avatar_url !== undefined) updates.avatar_url = avatar_url;

    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .update(updates)
      .eq("id", req.user.id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: "Profile updated", profile });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Failed to update profile" });
  }
};
