"use client";

import { useState, useEffect, useCallback } from "react";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { adminApi, categoriesApi } from "@/libs/api";
import { Category } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useI18n } from "@/libs/i18n";

interface CategoryForm {
  name: string;
  description: string;
  parent_id: string | null;
  image_url: string;
  sort_order: number;
}

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  parent_id: null,
  image_url: "",
  sort_order: 0,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { t } = useI18n();

  const fetchCategories = useCallback(async () => {
    try {
      const [treeRes, flatRes] = await Promise.all([
        categoriesApi.getTree(),
        categoriesApi.getAll(),
      ]);
      setCategories(treeRes.categories || []);
      setAllCategories(flatRes.categories || []);
    } catch {
      /* empty */
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOpen = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setForm({
        name: category.name,
        description: category.description || "",
        parent_id: category.parent_id || null,
        image_url: category.image_url || "",
        sort_order: category.sort_order || 0,
      });
    } else {
      setEditingCategory(null);
      setForm(emptyForm);
    }
    setError("");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError("");
    try {
      if (editingCategory) {
        await adminApi.updateCategory(editingCategory.id, form);
      } else {
        await adminApi.createCategory(form);
      }
      setDialogOpen(false);
      fetchCategories();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await adminApi.deleteCategory(deletingId);
      setDeleteDialogOpen(false);
      setDeletingId(null);
      fetchCategories();
    } catch {
      /* empty */
    }
  };

  const flattenTree = (cats: Category[], depth = 0): (Category & { depth: number })[] => {
    const result: (Category & { depth: number })[] = [];
    for (const cat of cats) {
      result.push({ ...cat, depth });
      if (cat.subcategories?.length) {
        result.push(...flattenTree(cat.subcategories, depth + 1));
      }
    }
    return result;
  };

  if (isLoading) return <LoadingSpinner fullPage />;

  const flatCategories = flattenTree(categories);
  const parentCategories = allCategories.filter((c) => !c.parent_id);

  return (
    <Box>
      <Box className="flex items-center justify-between mb-4">
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {t("admin.categories")}
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>
          {t("admin.addCategory")}
        </Button>
      </Box>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.name")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Slug</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.products")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Sort</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.actions")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {flatCategories.map((cat) => (
                <TableRow key={cat.id} hover>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, pl: cat.depth * 3 }}
                    >
                      {cat.depth > 0 ? "└ " : ""}
                      {cat.name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {cat.slug}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={cat.parent_id ? "Sub" : "Parent"}
                      color={cat.parent_id ? "default" : "primary"}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{cat.product_count || 0}</TableCell>
                  <TableCell>{cat.sort_order}</TableCell>
                  <TableCell>
                    <IconButton size="small" color="primary" onClick={() => handleOpen(cat)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => { setDeletingId(cat.id); setDeleteDialogOpen(true); }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Category Form Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingCategory ? t("admin.editCategory") : t("admin.addCategory")}
        </DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth label={t("admin.name")} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth label={t("admin.description")} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                multiline rows={2}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t("admin.parent")}</InputLabel>
                <Select
                  value={form.parent_id || ""}
                  label={t("admin.parent")}
                  onChange={(e) => setForm({ ...form, parent_id: e.target.value || null })}
                >
                  <MenuItem value="">None (Top Level)</MenuItem>
                  {parentCategories
                    .filter((c) => c.id !== editingCategory?.id)
                    .map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Sort Order" type="number" value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth label="Image URL" value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>{t("admin.cancel")}</Button>
          <Button variant="contained" onClick={handleSave} disabled={isSaving}>
            {isSaving ? t("account.saving") : t("admin.save")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>{t("admin.deleteCategory")}</DialogTitle>
        <DialogContent>
          <CardContent sx={{ p: 0 }}>
            <Typography>{t("admin.confirmDelete")}</Typography>
          </CardContent>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>{t("admin.cancel")}</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>{t("admin.delete")}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
