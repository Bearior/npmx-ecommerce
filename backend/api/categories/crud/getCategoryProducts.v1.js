const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get products for a specific category (including subcategories)
 * @route   GET /api/categories/:slug/products
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = (page - 1) * limit;

    // Find category
    const { data: category } = await supabaseAdmin
      .from("categories")
      .select("id")
      .eq("slug", req.params.slug)
      .single();

    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }

    // Include subcategory products
    const { data: childCats } = await supabaseAdmin
      .from("categories")
      .select("id")
      .eq("parent_id", category.id);

    const categoryIds = [category.id, ...(childCats || []).map((c) => c.id)];

    const {
      data: products,
      error,
      count,
    } = await supabaseAdmin
      .from("products")
      .select(
        `*, category:categories(id, name, slug), images:product_images(id, url, alt_text, is_primary, sort_order)`,
        { count: "exact" }
      )
      .eq("is_active", true)
      .in("category_id", categoryIds)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      products,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    console.error("Get category products error:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};
