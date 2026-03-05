const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Get user's cart with items and totals
 * @route   GET /api/cart
 * @access  Private
 */
module.exports = async (req, res) => {
  try {
    const { data: items, error } = await supabaseAdmin
      .from("cart_items")
      .select(
        `*, product:products(id, name, slug, price, discount_price, stock_quantity, images:product_images(url, alt_text, is_primary)),
         variant:product_variants(id, name, sku, price_modifier, stock_quantity, attributes)`
      )
      .eq("user_id", req.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Calculate totals
    let subtotal = 0;
    const cartItems = items.map((item) => {
      const basePrice = item.product?.discount_price || item.product?.price || 0;
      const priceModifier = item.variant?.price_modifier || 0;
      const unitPrice = basePrice + priceModifier;
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      return {
        ...item,
        unit_price: unitPrice,
        total_price: totalPrice,
      };
    });

    res.json({
      items: cartItems,
      summary: {
        item_count: cartItems.length,
        subtotal: Math.round(subtotal * 100) / 100,
        shipping: subtotal > 100 ? 0 : 9.99,
        total: Math.round((subtotal + (subtotal > 100 ? 0 : 9.99)) * 100) / 100,
      },
    });
  } catch (err) {
    console.error("Get cart error:", err);
    res.status(500).json({ error: "Failed to fetch cart" });
  }
};
