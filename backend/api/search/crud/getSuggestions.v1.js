const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get search suggestions
 * @route   GET /api/search/suggestions?q=keyword
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ suggestions: [] });
    }

    const searchTerm = q.trim();

    const { data: products } = await supabaseAdmin
      .from("products")
      .select("name, slug, brand")
      .eq("is_active", true)
      .or(`name.ilike.%${searchTerm}%,brand.ilike.%${searchTerm}%`)
      .limit(8);

    const suggestions = (products || []).map((p) => ({
      name: p.name,
      slug: p.slug,
      brand: p.brand,
    }));

    res.json({ suggestions });
  } catch (err) {
    console.error("Suggestions error:", err);
    res.status(500).json({ error: "Failed to get suggestions" });
  }
};
