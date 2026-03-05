const { supabaseAdmin } = require("../../../config/supabase");

/**
 * Generate a unique order number: NPMX-YYYYMMDD-XXXX
 */
function generateOrderNumber() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `NPMX-${dateStr}-${random}`;
}

/**
 * @desc    Create order from user's cart
 * @route   POST /api/orders
 * @access  Private
 */
module.exports = async (req, res) => {
  try {
    const { shipping_address, billing_address, payment_method, notes } = req.body;

    // 1. Get cart items
    const { data: cartItems, error: cartError } = await supabaseAdmin
      .from("cart_items")
      .select(
        `*, product:products(id, name, sku, price, discount_price, stock_quantity),
         variant:product_variants(id, name, sku, price_modifier, stock_quantity)`
      )
      .eq("user_id", req.user.id);

    if (cartError) {
      return res.status(400).json({ error: cartError.message });
    }

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    // 2. Validate stock & calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const product = item.product;
      const variant = item.variant;

      // Check stock
      const availableStock = variant
        ? variant.stock_quantity
        : product.stock_quantity;
      if (item.quantity > availableStock) {
        return res.status(400).json({
          error: `Insufficient stock for "${product.name}"${variant ? ` (${variant.name})` : ""}. Available: ${availableStock}`,
        });
      }

      const unitPrice =
        (product.discount_price || product.price) +
        (variant?.price_modifier || 0);
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      orderItems.push({
        product_id: product.id,
        variant_id: variant?.id || null,
        product_name: product.name + (variant ? ` - ${variant.name}` : ""),
        product_sku: variant?.sku || product.sku,
        quantity: item.quantity,
        unit_price: unitPrice,
        total_price: totalPrice,
      });
    }

    const shippingCost = subtotal > 100 ? 0 : 9.99;
    const taxAmount = Math.round(subtotal * 0.07 * 100) / 100; // 7% tax
    const total =
      Math.round((subtotal + shippingCost + taxAmount) * 100) / 100;

    // 3. Create order
    const orderNumber = generateOrderNumber();
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: req.user.id,
        status: "pending",
        subtotal,
        discount_amount: 0,
        shipping_cost: shippingCost,
        tax_amount: taxAmount,
        total,
        shipping_address,
        billing_address: billing_address || shipping_address,
        payment_method,
        payment_status: "pending",
        notes: notes || null,
      })
      .select()
      .single();

    if (orderError) {
      return res.status(400).json({ error: orderError.message });
    }

    // 4. Create order items
    const orderItemsData = orderItems.map((item) => ({
      ...item,
      order_id: order.id,
    }));

    const { error: itemsError } = await supabaseAdmin
      .from("order_items")
      .insert(orderItemsData);
    if (itemsError) {
      // Rollback: delete the order
      await supabaseAdmin.from("orders").delete().eq("id", order.id);
      return res.status(400).json({ error: "Failed to create order items" });
    }

    // 5. Update stock
    for (const item of cartItems) {
      if (item.variant) {
        await supabaseAdmin
          .from("product_variants")
          .update({
            stock_quantity: item.variant.stock_quantity - item.quantity,
          })
          .eq("id", item.variant.id);
      }
      await supabaseAdmin
        .from("products")
        .update({
          stock_quantity: item.product.stock_quantity - item.quantity,
        })
        .eq("id", item.product.id);
    }

    // 6. Clear cart
    await supabaseAdmin
      .from("cart_items")
      .delete()
      .eq("user_id", req.user.id);

    // 7. Simulate payment (mock)
    await supabaseAdmin
      .from("orders")
      .update({ payment_status: "paid", status: "confirmed" })
      .eq("id", order.id);

    res.status(201).json({
      message: "Order placed successfully",
      order: {
        ...order,
        order_number: orderNumber,
        items: orderItemsData,
        payment_status: "paid",
        status: "confirmed",
      },
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ error: "Failed to create order" });
  }
};
