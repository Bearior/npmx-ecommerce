const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Create a new product
 * @route   POST /api/admin/products
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      short_description,
      sku,
      price,
      discount_price,
      cost_price,
      stock_quantity,
      low_stock_threshold,
      category_id,
      brand,
      tags,
      is_active,
      is_featured,
      weight,
      dimensions,
      metadata,
      images,
      variants,
    } = req.body;

    // Auto-generate slug if not provided
    const productSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const { data: product, error } = await supabaseAdmin
      .from("products")
      .insert({
        name,
        slug: productSlug,
        description,
        short_description,
        sku,
        price,
        discount_price,
        cost_price,
        stock_quantity: stock_quantity || 0,
        low_stock_threshold: low_stock_threshold || 5,
        category_id,
        brand,
        tags: tags || [],
        is_active: is_active !== false,
        is_featured: is_featured || false,
        weight,
        dimensions,
        metadata: metadata || {},
      })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    // Insert images
    if (images?.length) {
      const imageData = images.map((img, idx) => ({
        product_id: product.id,
        url: img.url,
        alt_text: img.alt_text || "",
        is_primary: img.is_primary || idx === 0,
        sort_order: idx,
      }));
      await supabaseAdmin.from("product_images").insert(imageData);
    }

    // Insert variants
    if (variants?.length) {
      const variantData = variants.map((v) => ({
        product_id: product.id,
        name: v.name,
        sku: v.sku,
        price_modifier: v.price_modifier || 0,
        stock_quantity: v.stock_quantity || 0,
        attributes: v.attributes || {},
      }));
      await supabaseAdmin.from("product_variants").insert(variantData);
    }

    res.status(201).json({ message: "Product created", product });
  } catch (err) {
    console.error("Admin create product error:", err);
    res.status(500).json({ error: "Failed to create product" });
  }
};
