const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get category by slug with subcategories
 * @route   GET /api/categories/:slug
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const { data: category, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .eq("slug", req.params.slug)
      .eq("is_active", true)
      .single();

    if (error || !category) {
      return res.status(404).json({ error: "Category not found" });
    }

    // Get subcategories
    const { data: subcategories } = await supabaseAdmin
      .from("categories")
      .select("*")
      .eq("parent_id", category.id)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    res.json({ category: { ...category, subcategories: subcategories || [] } });
  } catch (err) {
    console.error("Get category by slug error:", err);
    res.status(500).json({ error: "Failed to fetch category" });
  }
};
