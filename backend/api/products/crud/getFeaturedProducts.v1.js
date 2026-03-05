const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get featured products
 * @route   GET /api/products/featured
 * @access  Public
 */
module.exports = async (_req, res) => {
  try {
    const { data: products, error } = await supabaseAdmin
      .from("products")
      .select(
        `*, category:categories(id, name, slug), images:product_images(id, url, alt_text, is_primary, sort_order)`
      )
      .eq("is_active", true)
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .limit(12);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ products });
  } catch (err) {
    console.error("Get featured products error:", err);
    res.status(500).json({ error: "Failed to fetch featured products" });
  }
};
