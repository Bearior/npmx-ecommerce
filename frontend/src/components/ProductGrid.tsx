"use client";

import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { Product } from "@/types";
import ProductCard from "./ProductCard";
import { useI18n } from "@/libs/i18n";

interface ProductGridProps {
  products: Product[];
  emptyMessage?: string;
}

export default function ProductGrid({
  products,
  emptyMessage,
}: ProductGridProps) {
  const { t } = useI18n();

  if (products.length === 0) {
    return (
      <Box className="flex items-center justify-center py-16">
        <Typography variant="h6" color="text.secondary">
          {emptyMessage || t("shop.noProducts")}
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={2}>
      {products.map((product) => (
        <Grid item xs={6} sm={4} md={3} key={product.id}>
          <ProductCard product={product} />
        </Grid>
      ))}
    </Grid>
  );
}
