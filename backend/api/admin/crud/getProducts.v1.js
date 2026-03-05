const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Get all products with filters
 * @route   GET /api/admin/products
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from("products")
      .select(
        `*, category:categories(id, name, slug), images:product_images(id, url, alt_text, is_primary)`,
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (req.query.search) {
      query = query.or(
        `name.ilike.%${req.query.search}%,sku.ilike.%${req.query.search}%`
      );
    }
    if (req.query.category) {
      query = query.eq("category_id", req.query.category);
    }
    if (req.query.active !== undefined) {
      query = query.eq("is_active", req.query.active === "true");
    }

    const { data: products, error, count } = await query;

    if (error) return res.status(400).json({ error: error.message });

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
    console.error("Admin get products error:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};
