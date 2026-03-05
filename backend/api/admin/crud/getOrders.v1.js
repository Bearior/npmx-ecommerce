const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Get all orders with filters
 * @route   GET /api/admin/orders
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from("orders")
      .select(`*`, { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (req.query.status) query = query.eq("status", req.query.status);
    if (req.query.search) {
      query = query.or(
        `order_number.ilike.%${req.query.search}%`
      );
    }

    const { data: orders, error, count } = await query;
    if (error) return res.status(400).json({ error: error.message });

    // Fetch user profiles separately (orders.user_id -> auth.users, not profiles)
    const userIds = [...new Set(orders.map((o) => o.user_id))];
    const { data: profiles } = userIds.length
      ? await supabaseAdmin
          .from("profiles")
          .select("id, email, full_name")
          .in("id", userIds)
      : { data: [] };
    const profileMap = Object.fromEntries((profiles || []).map((p) => [p.id, p]));
    const enriched = orders.map((o) => ({ ...o, user: profileMap[o.user_id] || null }));

    res.json({
      orders: enriched,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    console.error("Admin get orders error:", err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
};
