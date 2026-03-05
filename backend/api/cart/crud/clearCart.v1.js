const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Clear all items from cart
 * @route   DELETE /api/cart
 * @access  Private
 */
module.exports = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from("cart_items")
      .delete()
      .eq("user_id", req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: "Cart cleared" });
  } catch (err) {
    console.error("Clear cart error:", err);
    res.status(500).json({ error: "Failed to clear cart" });
  }
};
