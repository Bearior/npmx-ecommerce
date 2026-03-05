const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get all active categories
 * @route   GET /api/categories
 * @access  Public
 */
module.exports = async (_req, res) => {
  try {
    const { data: categories, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ categories });
  } catch (err) {
    console.error("Get categories error:", err);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
};
