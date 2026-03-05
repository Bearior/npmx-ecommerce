const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Update a product
 * @route   PUT /api/admin/products/:id
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.images;
    delete updates.variants;

    if (updates.name && !updates.slug) {
      updates.slug = updates.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }

    const { data: product, error } = await supabaseAdmin
      .from("products")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error || !product)
      return res.status(404).json({ error: "Product not found" });

    // Update images if provided
    if (req.body.images) {
      await supabaseAdmin
        .from("product_images")
        .delete()
        .eq("product_id", product.id);
      const imageData = req.body.images.map((img, idx) => ({
        product_id: product.id,
        url: img.url,
        alt_text: img.alt_text || "",
        is_primary: img.is_primary || idx === 0,
        sort_order: idx,
      }));
      await supabaseAdmin.from("product_images").insert(imageData);
    }

    // Update variants if provided
    if (req.body.variants) {
      await supabaseAdmin
        .from("product_variants")
        .delete()
        .eq("product_id", product.id);
      const variantData = req.body.variants.map((v) => ({
        product_id: product.id,
        name: v.name,
        sku: v.sku,
        price_modifier: v.price_modifier || 0,
        stock_quantity: v.stock_quantity || 0,
        attributes: v.attributes || {},
      }));
      await supabaseAdmin.from("product_variants").insert(variantData);
    }

    res.json({ message: "Product updated", product });
  } catch (err) {
    console.error("Admin update product error:", err);
    res.status(500).json({ error: "Failed to update product" });
  }
};
