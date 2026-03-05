const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Admin: Update a category
 * @route   PUT /api/admin/categories/:id
 * @access  Admin
 */
module.exports = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.name && !updates.slug) {
      updates.slug = updates.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }

    const { data: category, error } = await supabaseAdmin
      .from("categories")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error || !category)
      return res.status(404).json({ error: "Category not found" });
    res.json({ message: "Category updated", category });
  } catch (err) {
    console.error("Admin update category error:", err);
    res.status(500).json({ error: "Failed to update category" });
  }
};
