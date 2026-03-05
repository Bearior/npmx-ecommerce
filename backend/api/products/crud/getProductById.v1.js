const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const { data: product, error } = await supabaseAdmin
      .from("products")
      .select(
        `*, category:categories(id, name, slug, parent_id), 
         images:product_images(id, url, alt_text, is_primary, sort_order), 
         variants:product_variants(id, name, sku, price_modifier, stock_quantity, attributes, is_active)`
      )
      .eq("id", req.params.id)
      .eq("is_active", true)
      .single();

    if (error || !product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Sort images by sort_order
    if (product.images) {
      product.images.sort((a, b) => a.sort_order - b.sort_order);
    }

    res.json({ product });
  } catch (err) {
    console.error("Get product by ID error:", err);
    res.status(500).json({ error: "Failed to fetch product" });
  }
};
