const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Create a category
 * @route   POST /api/admin/categories
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const { name, description, image_url, parent_id, sort_order, is_active } =
      req.body;
    const slug =
      req.body.slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const { data: category, error } = await supabaseAdmin
      .from("categories")
      .insert({
        name,
        slug,
        description,
        image_url,
        parent_id,
        sort_order: sort_order || 0,
        is_active: is_active !== false,
      })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json({ message: "Category created", category });
  } catch (err) {
    console.error("Admin create category error:", err);
    res.status(500).json({ error: "Failed to create category" });
  }
};
