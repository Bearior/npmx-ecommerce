"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/Delete";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import { useAuthStore, useCartStore } from "@/libs/store";
import { formatPrice, getPrimaryImage } from "@/libs/utils";
import { useI18n } from "@/libs/i18n";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function CartPage() {
  const { isAuthenticated } = useAuthStore();
  const { items, summary, isLoading, fetchCart, updateQuantity, removeFromCart } = useCartStore();
  const { t } = useI18n();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  if (!isAuthenticated) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: "center" }}>
        <ShoppingBagIcon sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
        <Typography variant="h5" sx={{ mb: 2 }}>
          {t("cart.signInToView")}
        </Typography>
        <Link href="/login">
          <Button variant="contained">{t("nav.signIn")}</Button>
        </Link>
      </Container>
    );
  }

  if (isLoading) return <LoadingSpinner fullPage />;

  if (items.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: "center" }}>
        <ShoppingBagIcon sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
        <Typography variant="h5" sx={{ mb: 1 }}>
          {t("cart.empty")}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {t("cart.emptyDesc")}
        </Typography>
        <Link href="/shop">
          <Button variant="contained">{t("cart.continueShopping")}</Button>
        </Link>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        {t("cart.title")} ({items.length} {items.length === 1 ? t("cart.item") : t("cart.items")})
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          {items.map((item) => {
            const imageUrl = getPrimaryImage(item.product?.images);
            return (
              <Card key={item.id} sx={{ mb: 2 }}>
                <CardContent>
                  <Box className="flex gap-4">
                    <Link href={`/product/${item.product?.slug || ""}`}>
                      <Box className="relative w-24 h-24 md:w-32 md:h-32 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                        <Image src={imageUrl} alt={item.product?.name || ""} fill className="object-cover" />
                      </Box>
                    </Link>

                    <Box className="flex-grow">
                      <Link href={`/product/${item.product?.slug || ""}`} className="no-underline text-inherit">
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {item.product?.name}
                        </Typography>
                      </Link>
                      {item.variant && (
                        <Typography variant="body2" color="text.secondary">
                          {item.variant.name}
                        </Typography>
                      )}
                      <Typography variant="body1" sx={{ fontWeight: 700, color: "primary.main", mt: 1 }}>
                        {formatPrice(item.unit_price || 0)}
                      </Typography>

                      <Box className="flex items-center justify-between mt-2">
                        <Box className="flex items-center gap-1">
                          <IconButton
                            size="small"
                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            disabled={item.quantity <= 1}
                          >
                            <RemoveIcon fontSize="small" />
                          </IconButton>
                          <Typography variant="body2" sx={{ minWidth: 30, textAlign: "center", fontWeight: 600 }}>
                            {item.quantity}
                          </Typography>
                          <IconButton size="small" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </Box>

                        <Box className="flex items-center gap-2">
                          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {formatPrice(item.total_price || 0)}
                          </Typography>
                          <IconButton color="error" size="small" onClick={() => removeFromCart(item.id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ position: "sticky", top: 80 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                {t("cart.orderSummary")}
              </Typography>
              <Box className="space-y-2">
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("cart.subtotal")}</Typography>
                  <Typography variant="body2">{formatPrice(summary.subtotal)}</Typography>
                </Box>
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("cart.shipping")}</Typography>
                  <Typography variant="body2">
                    {summary.shipping === 0 ? t("cart.free") : formatPrice(summary.shipping)}
                  </Typography>
                </Box>
                {summary.shipping > 0 && (
                  <Typography variant="caption" color="text.secondary">
                    {t("cart.freeShippingNote")}
                  </Typography>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box className="flex justify-between mb-3">
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{t("cart.total")}</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main" }}>
                  {formatPrice(summary.total)}
                </Typography>
              </Box>

              <Link href="/checkout">
                <Button variant="contained" fullWidth size="large" sx={{ fontWeight: 700 }}>
                  {t("cart.checkout")}
                </Button>
              </Link>

              <Link href="/shop">
                <Button fullWidth sx={{ mt: 1 }}>
                  {t("cart.continueShopping")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
