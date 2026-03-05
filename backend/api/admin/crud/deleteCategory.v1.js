const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Delete (soft-delete) a category
 * @route   DELETE /api/admin/categories/:id
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from("categories")
      .update({ is_active: false })
      .eq("id", req.params.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: "Category deleted (deactivated)" });
  } catch (err) {
    console.error("Admin delete category error:", err);
    res.status(500).json({ error: "Failed to delete category" });
  }
};
