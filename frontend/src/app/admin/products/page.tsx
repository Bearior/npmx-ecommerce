"use client";

import { useState, useEffect, useCallback } from "react";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Chip from "@mui/material/Chip";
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
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import Image from "next/image";
import { adminApi, categoriesApi } from "@/libs/api";
import { formatPrice, getPrimaryImage } from "@/libs/utils";
import { Product, Category } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useI18n } from "@/libs/i18n";

interface ProductForm {
  name: string;
  description: string;
  brand: string;
  price: number;
  discount_price: number | null;
  sku: string;
  stock_quantity: number;
  category_id: string;
  is_active: boolean;
  is_featured: boolean;
  tags: string;
}

const emptyForm: ProductForm = {
  name: "",
  description: "",
  brand: "",
  price: 0,
  discount_price: null,
  sku: "",
  stock_quantity: 0,
  category_id: "",
  is_active: true,
  is_featured: false,
  tags: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { t } = useI18n();

  const fetchProducts = useCallback(async () => {
    try {
      const res = await adminApi.getProducts({ page: String(page + 1), limit: String(rowsPerPage) });
      setProducts(res.products || []);
      setTotal(res.pagination?.total || 0);
    } catch {
      /* empty */
    } finally {
      setIsLoading(false);
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    fetchProducts();
    categoriesApi.getAll().then((res) => setCategories(res.categories || []));
  }, [fetchProducts]);

  const handleOpen = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setForm({
        name: product.name,
        description: product.description || "",
        brand: product.brand || "",
        price: product.price,
        discount_price: product.discount_price,
        sku: product.sku,
        stock_quantity: product.stock_quantity,
        category_id: product.category_id || "",
        is_active: product.is_active,
        is_featured: product.is_featured,
        tags: product.tags?.join(", ") || "",
      });
    } else {
      setEditingProduct(null);
      setForm(emptyForm);
    }
    setError("");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(",").map((t) => t.trim()) : [],
      };
      if (editingProduct) {
        await adminApi.updateProduct(editingProduct.id, payload);
      } else {
        await adminApi.createProduct(payload);
      }
      setDialogOpen(false);
      fetchProducts();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await adminApi.deleteProduct(deletingId);
      setDeleteDialogOpen(false);
      setDeletingId(null);
      fetchProducts();
    } catch {
      /* empty */
    }
  };

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <Box>
      <Box className="flex items-center justify-between mb-4">
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Products
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>
          Add Product
        </Button>
      </Box>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.products")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.sku")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.price")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.stock")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.status")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.actions")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id} hover>
                  <TableCell>
                    <Box className="flex items-center gap-3">
                      <Box className="relative w-12 h-12 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                        <Image
                          src={getPrimaryImage(product.images)}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {product.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {product.brand}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{product.sku}</TableCell>
                  <TableCell>
                    {product.discount_price ? (
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: "error.main" }}>
                          {formatPrice(product.discount_price)}
                        </Typography>
                        <Typography variant="caption" sx={{ textDecoration: "line-through" }} color="text.secondary">
                          {formatPrice(product.price)}
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatPrice(product.price)}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={product.stock_quantity}
                      color={product.stock_quantity > 10 ? "success" : product.stock_quantity > 0 ? "warning" : "error"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={product.is_active ? "Active" : "Inactive"}
                      color={product.is_active ? "success" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" color="primary" onClick={() => handleOpen(product)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => { setDeletingId(product.id); setDeleteDialogOpen(true); }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }}
        />
      </Card>

      {/* Product Form Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingProduct ? t("admin.editProduct") : t("admin.addProduct")}
        </DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={8}>
              <TextField
                fullWidth label={t("admin.name")} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label={t("admin.sku")} value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth label={t("admin.description")} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                multiline rows={3}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label={t("admin.brand")} value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label={t("admin.price")} type="number" value={form.price}
                onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label={t("admin.discountPrice")} type="number" value={form.discount_price || ""}
                onChange={(e) => setForm({ ...form, discount_price: e.target.value ? parseFloat(e.target.value) : null })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label={t("admin.stockQty")} type="number" value={form.stock_quantity}
                onChange={(e) => setForm({ ...form, stock_quantity: parseInt(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>{t("admin.category")}</InputLabel>
                <Select
                  value={form.category_id}
                  label={t("admin.category")}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label={t("admin.tags")} value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={<Switch checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />}
                label={t("admin.active")}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={<Switch checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />}
                label={t("admin.featured")}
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
        <DialogTitle>{t("admin.deleteProduct")}</DialogTitle>
        <DialogContent>
          <Typography>{t("admin.confirmDelete")}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>{t("admin.cancel")}</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>{t("admin.delete")}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
