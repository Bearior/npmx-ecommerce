const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get reviews for a product
 * @route   GET /api/products/:id/reviews
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const offset = (page - 1) * limit;

    const {
      data: reviews,
      error,
      count,
    } = await supabaseAdmin
      .from("product_reviews")
      .select(`*`, { count: "exact" })
      .eq("product_id", req.params.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Fetch user profiles separately
    const userIds = [...new Set(reviews.map((r) => r.user_id))];
    const { data: profiles } = userIds.length
      ? await supabaseAdmin
          .from("profiles")
          .select("id, full_name, avatar_url")
          .in("id", userIds)
      : { data: [] };
    const profileMap = Object.fromEntries((profiles || []).map((p) => [p.id, p]));
    const enrichedReviews = reviews.map((r) => ({ ...r, user: profileMap[r.user_id] || null }));

    // Calculate average rating
    const { data: avgData } = await supabaseAdmin
      .from("product_reviews")
      .select("rating")
      .eq("product_id", req.params.id);

    const avgRating =
      avgData && avgData.length > 0
        ? avgData.reduce((sum, r) => sum + r.rating, 0) / avgData.length
        : 0;

    res.json({
      reviews: enrichedReviews,
      average_rating: Math.round(avgRating * 10) / 10,
      total_reviews: count,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    console.error("Get reviews error:", err);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
};
