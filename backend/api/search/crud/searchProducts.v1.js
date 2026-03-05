const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Search products by keyword with filters
 * @route   GET /api/search?q=keyword&category=slug&min_price=10&max_price=100&sort=price-asc
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = (page - 1) * limit;

    if (!q || q.trim().length < 2) {
      return res
        .status(400)
        .json({ error: "Search query must be at least 2 characters" });
    }

    const searchTerm = q.trim();

    let query = supabaseAdmin
      .from("products")
      .select(
        `*, category:categories(id, name, slug), images:product_images(id, url, alt_text, is_primary, sort_order)`,
        { count: "exact" }
      )
      .eq("is_active", true)
      .or(
        `name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,brand.ilike.%${searchTerm}%,sku.ilike.%${searchTerm}%`
      );

    // Additional filters
    if (req.query.category) {
      const { data: cat } = await supabaseAdmin
        .from("categories")
        .select("id")
        .eq("slug", req.query.category)
        .single();
      if (cat) {
        const { data: childCats } = await supabaseAdmin
          .from("categories")
          .select("id")
          .eq("parent_id", cat.id);
        const ids = [cat.id, ...(childCats || []).map((c) => c.id)];
        query = query.in("category_id", ids);
      }
    }

    if (req.query.min_price)
      query = query.gte("price", parseFloat(req.query.min_price));
    if (req.query.max_price)
      query = query.lte("price", parseFloat(req.query.max_price));

    const sortMap = {
      "price-asc": { column: "price", ascending: true },
      "price-desc": { column: "price", ascending: false },
      newest: { column: "created_at", ascending: false },
      name: { column: "name", ascending: true },
      relevance: { column: "name", ascending: true },
    };
    const sort = sortMap[req.query.sort] || sortMap.relevance;
    query = query.order(sort.column, { ascending: sort.ascending });
    query = query.range(offset, offset + limit - 1);

    const { data: products, error, count } = await query;

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      query: searchTerm,
      products,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: "Search failed" });
  }
};
