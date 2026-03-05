const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get order count by status
 * @route   GET /api/analytics/orders-by-status
 * @access  Admin
 */
module.exports = async (_req, res) => {
  try {
    // Single query: fetch all orders' statuses and group in JS
    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select("status");

    if (error) throw error;

    const statusCounts = {};
    const statuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "refunded",
    ];

    // Initialize all statuses to 0
    statuses.forEach((s) => {
      statusCounts[s] = 0;
    });

    // Count occurrences
    (orders || []).forEach((order) => {
      if (statusCounts[order.status] !== undefined) {
        statusCounts[order.status]++;
      }
    });

    const result = statuses.map((status) => ({
      status,
      count: statusCounts[status],
    }));

    res.json({ ordersByStatus: result });
  } catch (err) {
    console.error("Orders by status error:", err);
    res.status(500).json({ error: "Failed to fetch orders by status" });
  }
};
