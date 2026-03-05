const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get admin dashboard statistics
 * @route   GET /api/analytics/dashboard
 * @access  Admin
 */
module.exports = async (_req, res) => {
  try {
    // Run all queries in parallel for better performance
    const [
      revenueResult,
      ordersResult,
      customersResult,
      productsResult,
      lowStockResult,
      pendingResult,
    ] = await Promise.all([
      supabaseAdmin
        .from("orders")
        .select("total")
        .in("payment_status", ["paid"]),
      supabaseAdmin
        .from("orders")
        .select("*", { count: "exact", head: true }),
      supabaseAdmin
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "customer"),
      supabaseAdmin
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true),
      supabaseAdmin
        .from("products")
        .select("id, name, stock_quantity, low_stock_threshold")
        .eq("is_active", true)
        .lt("stock_quantity", 10),
      supabaseAdmin
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending"),
    ]);

    const totalRevenue = (revenueResult.data || []).reduce(
      (sum, o) => sum + parseFloat(o.total),
      0
    );

    res.json({
      stats: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders: ordersResult.count || 0,
        totalCustomers: customersResult.count || 0,
        totalProducts: productsResult.count || 0,
        pendingOrders: pendingResult.count || 0,
        lowStockProducts: lowStockResult.data?.length || 0,
      },
      lowStockItems: lowStockResult.data || [],
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
};
