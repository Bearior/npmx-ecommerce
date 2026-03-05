const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get all dashboard data in a single request (stats + revenue + top products + orders by status)
 * @route   GET /api/analytics/dashboard-full?period=30d&topLimit=5
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const period = req.query.period || "30d";
    const periodMap = { "7d": 7, "30d": 30, "90d": 90, "1y": 365 };
    const days = periodMap[period] || 30;
    const topLimit = Math.min(parseInt(req.query.topLimit) || 5, 50);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Run ALL queries in parallel
    const [
      paidOrdersResult,
      allOrdersResult,
      customersResult,
      productsResult,
      lowStockResult,
      pendingOrdersResult,
      revenueOrdersResult,
      orderItemsResult,
      allStatusResult,
    ] = await Promise.all([
      // Stats: revenue
      supabaseAdmin
        .from("orders")
        .select("total")
        .in("payment_status", ["paid"]),
      // Stats: total orders count
      supabaseAdmin
        .from("orders")
        .select("*", { count: "exact", head: true }),
      // Stats: customers count
      supabaseAdmin
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "customer"),
      // Stats: products count
      supabaseAdmin
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true),
      // Stats: low stock
      supabaseAdmin
        .from("products")
        .select("id, name, stock_quantity, low_stock_threshold")
        .eq("is_active", true)
        .lt("stock_quantity", 10),
      // Stats: pending orders
      supabaseAdmin
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending"),
      // Revenue chart data
      supabaseAdmin
        .from("orders")
        .select("total, created_at")
        .gte("created_at", startDate.toISOString())
        .in("payment_status", ["paid"])
        .order("created_at", { ascending: true }),
      // Top products
      supabaseAdmin
        .from("order_items")
        .select("product_id, product_name, quantity, total_price"),
      // Orders by status
      supabaseAdmin.from("orders").select("status"),
    ]);

    // --- Calculate stats ---
    const totalRevenue = (paidOrdersResult.data || []).reduce(
      (sum, o) => sum + parseFloat(o.total),
      0
    );

    // --- Revenue chart ---
    const dailyRevenue = {};
    (revenueOrdersResult.data || []).forEach((order) => {
      const date = order.created_at.split("T")[0];
      dailyRevenue[date] =
        (dailyRevenue[date] || 0) + parseFloat(order.total);
    });
    const revenueData = Object.entries(dailyRevenue).map(
      ([date, revenue]) => ({
        date,
        revenue: Math.round(revenue * 100) / 100,
      })
    );

    // --- Top products ---
    const productMap = {};
    (orderItemsResult.data || []).forEach((item) => {
      if (!productMap[item.product_id]) {
        productMap[item.product_id] = {
          product_id: item.product_id,
          product_name: item.product_name,
          total_quantity: 0,
          total_revenue: 0,
        };
      }
      productMap[item.product_id].total_quantity += item.quantity;
      productMap[item.product_id].total_revenue += parseFloat(
        item.total_price
      );
    });
    const topProducts = Object.values(productMap)
      .sort((a, b) => b.total_revenue - a.total_revenue)
      .slice(0, topLimit)
      .map((p) => ({
        ...p,
        total_revenue: Math.round(p.total_revenue * 100) / 100,
      }));

    // --- Orders by status ---
    const statuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "refunded",
    ];
    const statusCounts = {};
    statuses.forEach((s) => {
      statusCounts[s] = 0;
    });
    (allStatusResult.data || []).forEach((order) => {
      if (statusCounts[order.status] !== undefined) {
        statusCounts[order.status]++;
      }
    });
    const ordersByStatus = statuses.map((status) => ({
      status,
      count: statusCounts[status],
    }));

    res.json({
      stats: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders: allOrdersResult.count || 0,
        totalCustomers: customersResult.count || 0,
        totalProducts: productsResult.count || 0,
        pendingOrders: pendingOrdersResult.count || 0,
        lowStockProducts: lowStockResult.data?.length || 0,
      },
      lowStockItems: lowStockResult.data || [],
      revenueData,
      topProducts,
      ordersByStatus,
      period,
    });
  } catch (err) {
    console.error("Dashboard full error:", err);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
};
