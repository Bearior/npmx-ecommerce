const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get categories organized in a tree structure
 * @route   GET /api/categories/tree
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

    // Build tree structure
    const parentCategories = categories.filter((c) => !c.parent_id);
    const tree = parentCategories.map((parent) => ({
      ...parent,
      subcategories: categories.filter((c) => c.parent_id === parent.id),
    }));

    res.json({ categories: tree });
  } catch (err) {
    console.error("Get category tree error:", err);
    res.status(500).json({ error: "Failed to fetch category tree" });
  }
};
