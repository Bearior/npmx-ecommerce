const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Update user role
 * @route   PUT /api/admin/users/:id/role
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["customer", "admin"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const { data: user, error } = await supabaseAdmin
      .from("profiles")
      .update({ role })
      .eq("id", req.params.id)
      .select()
      .single();

    if (error || !user)
      return res.status(404).json({ error: "User not found" });
    res.json({ message: "User role updated", user });
  } catch (err) {
    console.error("Admin update user role error:", err);
    res.status(500).json({ error: "Failed to update user role" });
  }
};
