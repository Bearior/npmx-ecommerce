const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get top-selling products by revenue
 * @route   GET /api/analytics/top-products?limit=10
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);

    const { data: orderItems } = await supabaseAdmin
      .from("order_items")
      .select("product_id, product_name, quantity, total_price");

    // Aggregate by product
    const productMap = {};
    (orderItems || []).forEach((item) => {
      if (!productMap[item.product_id]) {
        productMap[item.product_id] = {
          product_id: item.product_id,
          product_name: item.product_name,
          total_quantity: 0,
          total_revenue: 0,
        };
      }
      productMap[item.product_id].total_quantity += item.quantity;
      productMap[item.product_id].total_revenue += parseFloat(item.total_price);
    });

    const topProducts = Object.values(productMap)
      .sort((a, b) => b.total_revenue - a.total_revenue)
      .slice(0, limit)
      .map((p) => ({
        ...p,
        total_revenue: Math.round(p.total_revenue * 100) / 100,
      }));

    res.json({ topProducts });
  } catch (err) {
    console.error("Top products error:", err);
    res.status(500).json({ error: "Failed to fetch top products" });
  }
};
