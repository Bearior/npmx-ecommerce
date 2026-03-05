const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Cancel an order and restore stock
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
module.exports = async (req, res) => {
  try {
    const { data: order, error: fetchError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", req.params.id)
      .eq("user_id", req.user.id)
      .single();

    if (fetchError || !order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (!["pending", "confirmed"].includes(order.status)) {
      return res
        .status(400)
        .json({ error: "Order cannot be cancelled at this stage" });
    }

    // Restore stock
    const { data: items } = await supabaseAdmin
      .from("order_items")
      .select("product_id, variant_id, quantity")
      .eq("order_id", order.id);

    for (const item of items || []) {
      if (item.variant_id) {
        const { data: variant } = await supabaseAdmin
          .from("product_variants")
          .select("stock_quantity")
          .eq("id", item.variant_id)
          .single();
        if (variant) {
          await supabaseAdmin
            .from("product_variants")
            .update({ stock_quantity: variant.stock_quantity + item.quantity })
            .eq("id", item.variant_id);
        }
      }
      const { data: product } = await supabaseAdmin
        .from("products")
        .select("stock_quantity")
        .eq("id", item.product_id)
        .single();
      if (product) {
        await supabaseAdmin
          .from("products")
          .update({ stock_quantity: product.stock_quantity + item.quantity })
          .eq("id", item.product_id);
      }
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from("orders")
      .update({ status: "cancelled", payment_status: "refunded" })
      .eq("id", order.id)
      .select()
      .single();

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    res.json({ message: "Order cancelled", order: updated });
  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).json({ error: "Failed to cancel order" });
  }
};
