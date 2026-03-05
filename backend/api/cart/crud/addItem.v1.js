const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Add item to cart (or increase quantity if already exists)
 * @route   POST /api/cart/items
 * @access  Private
 */
module.exports = async (req, res) => {
  try {
    const { product_id, variant_id, quantity } = req.body;

    // Check product exists and has stock
    const { data: product } = await supabaseAdmin
      .from("products")
      .select("id, stock_quantity, is_active")
      .eq("id", product_id)
      .single();

    if (!product || !product.is_active) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Check variant stock if variant specified
    if (variant_id) {
      const { data: variant } = await supabaseAdmin
        .from("product_variants")
        .select("id, stock_quantity, is_active")
        .eq("id", variant_id)
        .single();

      if (!variant || !variant.is_active) {
        return res.status(404).json({ error: "Variant not found" });
      }
      if (variant.stock_quantity < quantity) {
        return res
          .status(400)
          .json({ error: "Insufficient stock for selected variant" });
      }
    } else if (product.stock_quantity < quantity) {
      return res.status(400).json({ error: "Insufficient stock" });
    }

    // Check if already in cart (upsert)
    const { data: existing } = await supabaseAdmin
      .from("cart_items")
      .select("id, quantity")
      .eq("user_id", req.user.id)
      .eq("product_id", product_id)
      .eq("variant_id", variant_id || null)
      .maybeSingle();

    let result;
    if (existing) {
      const newQty = existing.quantity + quantity;
      const { data, error } = await supabaseAdmin
        .from("cart_items")
        .update({ quantity: newQty })
        .eq("id", existing.id)
        .select()
        .single();
      result = { data, error };
    } else {
      const { data, error } = await supabaseAdmin
        .from("cart_items")
        .insert({
          user_id: req.user.id,
          product_id,
          variant_id: variant_id || null,
          quantity,
        })
        .select()
        .single();
      result = { data, error };
    }

    if (result.error) {
      return res.status(400).json({ error: result.error.message });
    }

    res.status(201).json({ message: "Item added to cart", item: result.data });
  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({ error: "Failed to add item to cart" });
  }
};
