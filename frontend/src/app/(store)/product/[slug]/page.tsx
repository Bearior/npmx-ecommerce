"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import Rating from "@mui/material/Rating";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import { productsApi } from "@/libs/api";
import { useAuthStore, useCartStore } from "@/libs/store";
import { formatPrice, getEffectivePrice, getDiscountPercent } from "@/libs/utils";
import { useI18n } from "@/libs/i18n";
import type { Product, ProductVariant } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function ProductPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

  const { isAuthenticated } = useAuthStore();
  const { addToCart } = useCartStore();
  const { t } = useI18n();

  useEffect(() => {
    async function load() {
      try {
        const data = await productsApi.getBySlug(slug);
        setProduct(data.product);
        if (data.product.variants?.length) {
          setSelectedVariant(data.product.variants[0]);
        }
      } catch (err) {
        console.error("Failed to load product:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  if (loading) return <LoadingSpinner fullPage />;
  if (!product) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5">{t("product.notFound")}</Typography>
        <Link href="/shop">
          <Button sx={{ mt: 2 }}>{t("product.backToShop")}</Button>
        </Link>
      </Container>
    );
  }

  const images = product.images || [];
  const effectivePrice = getEffectivePrice(product.price, product.discount_price);
  const discountPercent = getDiscountPercent(product.price, product.discount_price);
  const variantPrice = selectedVariant ? effectivePrice + selectedVariant.price_modifier : effectivePrice;
  const availableStock = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      setSnackbar({ open: true, message: t("product.pleaseSignIn"), severity: "error" });
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, quantity, selectedVariant?.id);
      setSnackbar({ open: true, message: t("product.addedToCart"), severity: "success" });
    } catch (err: unknown) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : "Failed to add to cart",
        severity: "error",
      });
    } finally {
      setAdding(false);
    }
  };

  // Group variants by attribute type
  const variantGroups: Record<string, Set<string>> = {};
  product.variants?.forEach((v) => {
    Object.entries(v.attributes).forEach(([key, value]) => {
      if (!variantGroups[key]) variantGroups[key] = new Set();
      variantGroups[key].add(value);
    });
  });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link href="/" className="no-underline text-gray-500 hover:text-gray-900">{t("common.home")}</Link>
        <Link href="/shop" className="no-underline text-gray-500 hover:text-gray-900">{t("nav.shop")}</Link>
        {product.category && (
          <Link href={`/shop?category=${product.category.slug}`} className="no-underline text-gray-500 hover:text-gray-900">
            {product.category.name}
          </Link>
        )}
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Grid container spacing={4}>
        {/* Image Gallery */}
        <Grid item xs={12} md={6}>
          <Box className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">
            <Image
              src={images[selectedImage]?.url || "/placeholder-product.svg"}
              alt={images[selectedImage]?.alt_text || product.name}
              fill
              className="object-cover"
              priority
            />
            {discountPercent > 0 && (
              <Chip
                label={`-${discountPercent}% OFF`}
                color="error"
                sx={{ position: "absolute", top: 16, left: 16, fontWeight: 700 }}
              />
            )}
          </Box>
          {images.length > 1 && (
            <Box className="flex gap-2 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <Box
                  key={img.id}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden cursor-pointer border-2 flex-shrink-0 ${
                    idx === selectedImage ? "border-blue-500" : "border-transparent"
                  }`}
                  onClick={() => setSelectedImage(idx)}
                >
                  <Image src={img.url} alt={img.alt_text} fill className="object-cover" />
                </Box>
              ))}
            </Box>
          )}
        </Grid>

        {/* Product Info */}
        <Grid item xs={12} md={6}>
          {product.brand && (
            <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 2 }}>
              {product.brand}
            </Typography>
          )}
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {product.name}
          </Typography>

          <Box className="flex items-center gap-2 mb-3">
            <Rating value={4.5} precision={0.5} readOnly size="small" />
            <Typography variant="body2" color="text.secondary">
              (4.5 {t("product.stars")})
            </Typography>
          </Box>

          {/* Price */}
          <Box className="flex items-center gap-3 mb-4">
            <Typography variant="h4" sx={{ fontWeight: 800, color: "primary.main" }}>
              {formatPrice(variantPrice)}
            </Typography>
            {product.discount_price && (
              <Typography variant="h6" sx={{ textDecoration: "line-through", color: "text.disabled" }}>
                {formatPrice(product.price + (selectedVariant?.price_modifier || 0))}
              </Typography>
            )}
          </Box>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {product.short_description || product.description}
          </Typography>

          <Divider sx={{ my: 2 }} />

          {/* Variant Selection */}
          {product.variants && product.variants.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                {t("product.selectOption")}
              </Typography>
              <Box className="flex flex-wrap gap-2">
                {product.variants
                  .filter((v) => v.is_active)
                  .map((variant) => (
                    <Chip
                      key={variant.id}
                      label={variant.name}
                      variant={selectedVariant?.id === variant.id ? "filled" : "outlined"}
                      color={selectedVariant?.id === variant.id ? "primary" : "default"}
                      onClick={() => setSelectedVariant(variant)}
                      disabled={variant.stock_quantity <= 0}
                    />
                  ))}
              </Box>
            </Box>
          )}

          {/* Quantity */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
              {t("product.quantity")}
            </Typography>
            <Box className="flex items-center gap-2">
              <IconButton
                size="small"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                sx={{ border: 1, borderColor: "divider" }}
              >
                <RemoveIcon fontSize="small" />
              </IconButton>
              <Typography variant="body1" sx={{ minWidth: 40, textAlign: "center", fontWeight: 600 }}>
                {quantity}
              </Typography>
              <IconButton
                size="small"
                onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                disabled={quantity >= availableStock}
                sx={{ border: 1, borderColor: "divider" }}
              >
                <AddIcon fontSize="small" />
              </IconButton>
              <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                {availableStock > 0 ? `${availableStock} ${t("product.inStock")}` : t("product.outOfStock")}
              </Typography>
            </Box>
          </Box>

          {/* Add to Cart */}
          <Button
            variant="contained"
            size="large"
            fullWidth
            startIcon={<ShoppingCartIcon />}
            onClick={handleAddToCart}
            disabled={availableStock <= 0 || adding}
            sx={{ py: 1.5, mb: 2, fontWeight: 700, fontSize: "1rem" }}
          >
            {adding ? t("product.adding") : availableStock <= 0 ? t("product.outOfStock") : t("product.addToCart")}
          </Button>

          {/* Shipping info */}
          <Box className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
            <LocalShippingIcon color="action" />
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {t("product.freeShipping")}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t("product.estimatedDelivery")}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* SKU & Tags */}
          <Box className="space-y-1">
            {product.sku && (
              <Typography variant="body2" color="text.secondary">
                <strong>SKU:</strong> {product.sku}
              </Typography>
            )}
            {product.tags.length > 0 && (
              <Box className="flex items-center gap-1 flex-wrap">
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mr: 1 }}>
                  Tags:
                </Typography>
                {product.tags.map((tag) => (
                  <Chip key={tag} label={tag} size="small" variant="outlined" />
                ))}
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>

      {/* Full Description */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
          {t("product.description")}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ whiteSpace: "pre-line", lineHeight: 1.8 }}>
          {product.description}
        </Typography>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
