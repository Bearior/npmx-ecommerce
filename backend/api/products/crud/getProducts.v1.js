const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get all products with filters, sorting, pagination
 * @route   GET /api/products
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from("products")
      .select(
        `*, category:categories(id, name, slug), images:product_images(id, url, alt_text, is_primary, sort_order)`,
        { count: "exact" }
      )
      .eq("is_active", true);

    // Filters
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

        const categoryIds = [cat.id, ...(childCats || []).map((c) => c.id)];
        query = query.in("category_id", categoryIds);
      }
    }

    if (req.query.min_price) {
      query = query.gte("price", parseFloat(req.query.min_price));
    }
    if (req.query.max_price) {
      query = query.lte("price", parseFloat(req.query.max_price));
    }
    if (req.query.brand) {
      query = query.ilike("brand", `%${req.query.brand}%`);
    }
    if (req.query.tags) {
      const tags = req.query.tags.split(",");
      query = query.overlaps("tags", tags);
    }

    // Sorting
    const sortMap = {
      "price-asc": { column: "price", ascending: true },
      "price-desc": { column: "price", ascending: false },
      newest: { column: "created_at", ascending: false },
      name: { column: "name", ascending: true },
    };
    const sort = sortMap[req.query.sort] || sortMap.newest;
    query = query.order(sort.column, { ascending: sort.ascending });

    // Pagination
    query = query.range(offset, offset + limit - 1);

    const { data: products, error, count } = await query;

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
    console.error("Get products error:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};
