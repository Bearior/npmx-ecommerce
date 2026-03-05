const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Get order by ID with user and items
 * @route   GET /api/admin/orders/:id
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select(
        `*, items:order_items(*, product:products(slug, images:product_images(url, alt_text, is_primary)))`
      )
      .eq("id", req.params.id)
      .single();

    if (error || !order)
      return res.status(404).json({ error: "Order not found" });

    // Fetch user profile separately
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name, phone")
      .eq("id", order.user_id)
      .single();
    order.user = profile || null;

    res.json({ order });
  } catch (err) {
    console.error("Admin get order error:", err);
    res.status(500).json({ error: "Failed to fetch order" });
  }
};
