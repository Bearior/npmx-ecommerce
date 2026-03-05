const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Delete (soft-delete) a product
 * @route   DELETE /api/admin/products/:id
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from("products")
      .update({ is_active: false })
      .eq("id", req.params.id);

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Product deleted (deactivated)" });
  } catch (err) {
    console.error("Admin delete product error:", err);
    res.status(500).json({ error: "Failed to delete product" });
  }
};
