const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get recent orders
 * @route   GET /api/analytics/recent-orders?limit=10
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);

    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select(`*`)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) return res.status(400).json({ error: error.message });

    // Fetch user profiles separately
    const userIds = [...new Set(orders.map((o) => o.user_id))];
    const { data: profiles } = userIds.length
      ? await supabaseAdmin
          .from("profiles")
          .select("id, email, full_name")
          .in("id", userIds)
      : { data: [] };
    const profileMap = Object.fromEntries((profiles || []).map((p) => [p.id, p]));
    const enriched = orders.map((o) => ({ ...o, user: profileMap[o.user_id] || null }));

    res.json({ orders: enriched });
  } catch (err) {
    console.error("Recent orders error:", err);
    res.status(500).json({ error: "Failed to fetch recent orders" });
  }
};
