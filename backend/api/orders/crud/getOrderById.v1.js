const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get order by ID (with items)
 * @route   GET /api/orders/:id
 * @access  Private
 */
module.exports = async (req, res) => {
  try {
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select(
        `*, items:order_items(*, product:products(slug, images:product_images(url, alt_text, is_primary)))`
      )
      .eq("id", req.params.id)
      .eq("user_id", req.user.id)
      .single();

    if (error || !order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ order });
  } catch (err) {
    console.error("Get order by ID error:", err);
    res.status(500).json({ error: "Failed to fetch order" });
  }
};
