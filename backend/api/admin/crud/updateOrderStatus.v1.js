const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Update order status / payment status
 * @route   PUT /api/admin/orders/:id/status
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const { status, payment_status } = req.body;
    const validStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "refunded",
    ];
    const validPaymentStatuses = ["pending", "paid", "failed", "refunded"];

    const updates = {};
    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: `Invalid status. Must be: ${validStatuses.join(", ")}`,
        });
      }
      updates.status = status;
    }
    if (payment_status) {
      if (!validPaymentStatuses.includes(payment_status)) {
        return res.status(400).json({
          error: `Invalid payment status. Must be: ${validPaymentStatuses.join(", ")}`,
        });
      }
      updates.payment_status = payment_status;
    }

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error || !order)
      return res.status(404).json({ error: "Order not found" });
    res.json({ message: "Order status updated", order });
  } catch (err) {
    console.error("Admin update order status error:", err);
    res.status(500).json({ error: "Failed to update order status" });
  }
};
