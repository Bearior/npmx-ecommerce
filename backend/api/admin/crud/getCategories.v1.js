const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Get all categories (including inactive)
 * @route   GET /api/admin/categories
 * @access  Admin
 */
module.exports = async (_req, res) => {
  try {
    const { data: categories, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) return res.status(400).json({ error: error.message });
    res.json({ categories });
  } catch (err) {
    console.error("Admin get categories error:", err);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
};
