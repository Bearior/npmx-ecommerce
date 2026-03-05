const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get user's orders with pagination and status filter
 * @route   GET /api/orders
 * @access  Private
 */
module.exports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from("orders")
      .select("*", { count: "exact" })
      .eq("user_id", req.user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (req.query.status) {
      query = query.eq("status", req.query.status);
    }

    const { data: orders, error, count } = await query;

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      orders,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    console.error("Get orders error:", err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
};
