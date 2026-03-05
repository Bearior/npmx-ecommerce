const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Update cart item quantity
 * @route   PUT /api/cart/items/:id
 * @access  Private
 */
module.exports = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: "Quantity must be at least 1" });
    }

    const { data: item, error } = await supabaseAdmin
      .from("cart_items")
      .update({ quantity })
      .eq("id", req.params.id)
      .eq("user_id", req.user.id)
      .select()
      .single();

    if (error || !item) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    res.json({ message: "Cart item updated", item });
  } catch (err) {
    console.error("Update cart item error:", err);
    res.status(500).json({ error: "Failed to update cart item" });
  }
};
