const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get revenue data grouped by date
 * @route   GET /api/analytics/revenue?period=7d|30d|90d|1y
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const period = req.query.period || "30d";
    const periodMap = { "7d": 7, "30d": 30, "90d": 90, "1y": 365 };
    const days = periodMap[period] || 30;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data: orders } = await supabaseAdmin
      .from("orders")
      .select("total, created_at")
      .gte("created_at", startDate.toISOString())
      .in("payment_status", ["paid"])
      .order("created_at", { ascending: true });

    // Group by date
    const dailyRevenue = {};
    (orders || []).forEach((order) => {
      const date = order.created_at.split("T")[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + parseFloat(order.total);
    });

    const revenueChart = Object.entries(dailyRevenue).map(
      ([date, revenue]) => ({
        date,
        revenue: Math.round(revenue * 100) / 100,
      })
    );

    res.json({ period, data: revenueChart });
  } catch (err) {
    console.error("Revenue data error:", err);
    res.status(500).json({ error: "Failed to fetch revenue data" });
  }
};
