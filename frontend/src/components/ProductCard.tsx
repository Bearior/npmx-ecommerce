"use client";

import { memo } from "react";
import Link from "next/link";
import Image from "next/image";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import type { Product } from "@/types";
import { formatPrice, getEffectivePrice, getDiscountPercent, getPrimaryImage } from "@/libs/utils";
import { useI18n } from "@/libs/i18n";

interface ProductCardProps {
  product: Product;
}

export default memo(function ProductCard({ product }: ProductCardProps) {
  const effectivePrice = getEffectivePrice(product.price, product.discount_price);
  const discountPercent = getDiscountPercent(product.price, product.discount_price);
  const imageUrl = getPrimaryImage(product.images);
  const { t } = useI18n();

  return (
    <Link href={`/product/${product.slug}`} className="no-underline">
      <Card
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          border: "1px solid",
          borderColor: "rgba(0,0,0,0.06)",
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "none",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          "&:hover": {
            borderColor: "rgba(0,0,0,0.1)",
            boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
            "& .product-img": { transform: "scale(1.05)" },
            "& .wishlist-btn": { opacity: 1 },
          },
        }}
      >
        {/* Image */}
        <Box
          sx={{
            position: "relative",
            aspectRatio: "3/4",
            bgcolor: "#f5f5f7",
            overflow: "hidden",
          }}
        >
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover product-img"
            style={{ transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)" }}
          />

          {/* Badges */}
          <Stack
            spacing={0.5}
            sx={{ position: "absolute", top: 10, left: 10 }}
          >
            {discountPercent > 0 && (
              <Chip
                label={`-${discountPercent}%`}
                size="small"
                sx={{
                  bgcolor: "#f43f5e",
                  color: "white",
                  fontWeight: 700,
                  fontSize: 11,
                  height: 22,
                }}
              />
            )}
          </Stack>

          {/* Wishlist */}
          <IconButton
            className="wishlist-btn"
            size="small"
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              bgcolor: "rgba(255,255,255,0.85)",
              backdropFilter: "blur(4px)",
              opacity: 0,
              transition: "opacity 0.2s",
              "&:hover": { bgcolor: "white" },
            }}
            onClick={(e) => e.preventDefault()}
          >
            <FavoriteBorderIcon sx={{ fontSize: 16 }} />
          </IconButton>

          {product.stock_quantity <= 0 && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                bgcolor: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Chip
                label={t("product.soldOut")}
                sx={{ bgcolor: "white", fontWeight: 700, fontSize: 12 }}
              />
            </Box>
          )}
        </Box>

        {/* Content */}
        <Box sx={{ p: 2, pt: 1.5, flexGrow: 1, display: "flex", flexDirection: "column" }}>
          {product.brand && (
            <Typography
              variant="caption"
              sx={{ color: "text.disabled", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5, fontSize: 10 }}
            >
              {product.brand}
            </Typography>
          )}
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, mt: 0.3, mb: 1, lineHeight: 1.35, fontSize: 13 }}
            className="line-clamp-2"
          >
            {product.name}
          </Typography>
          <Box sx={{ mt: "auto", display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: 15 }}>
              {formatPrice(effectivePrice)}
            </Typography>
            {product.discount_price && (
              <Typography
                variant="caption"
                sx={{ textDecoration: "line-through", color: "text.disabled", fontSize: 12 }}
              >
                {formatPrice(product.price)}
              </Typography>
            )}
          </Box>
        </Box>
      </Card>
    </Link>
  );
});
