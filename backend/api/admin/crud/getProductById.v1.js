const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Get product by ID (includes inactive)
 * @route   GET /api/admin/products/:id
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const { data: product, error } = await supabaseAdmin
      .from("products")
      .select(
        `*, category:categories(id, name, slug), 
         images:product_images(id, url, alt_text, is_primary, sort_order), 
         variants:product_variants(id, name, sku, price_modifier, stock_quantity, attributes, is_active)`
      )
      .eq("id", req.params.id)
      .single();

    if (error || !product)
      return res.status(404).json({ error: "Product not found" });

    res.json({ product });
  } catch (err) {
    console.error("Admin get product error:", err);
    res.status(500).json({ error: "Failed to fetch product" });
  }
};
