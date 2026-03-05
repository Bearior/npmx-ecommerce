"use client";

import { useState, useEffect, memo } from "react";
import Link from "next/link";
import Image from "next/image";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { productsApi, categoriesApi } from "@/libs/api";
import type { Product, Category } from "@/types";
import ProductGrid from "@/components/ProductGrid";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useI18n } from "@/libs/i18n";

/* ── Hero ──────────────────────────────────────── */
const HeroBanner = memo(function HeroBanner() {
  const { t } = useI18n();
  return (
    <Box
      sx={{
        position: "relative",
        minHeight: { xs: 480, md: 600 },
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        bgcolor: "#0f0f14",
      }}
    >
      <Image
        src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1600"
        alt="Fashion Banner"
        fill
        priority
        className="object-cover"
        style={{ opacity: 0.35 }}
      />
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(135deg, rgba(15,15,20,0.9) 0%, rgba(99,102,241,0.15) 100%)",
        }}
      />
      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
        <Box sx={{ maxWidth: 560, py: { xs: 4, md: 0 } }}>
          <Typography
            variant="overline"
            sx={{ letterSpacing: 4, mb: 2, display: "block", color: "rgba(255,255,255,0.5)", fontSize: 11 }}
          >
            {t("home.newSeason")}
          </Typography>
          <Typography
            sx={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: { xs: "2.5rem", md: "4rem" },
              lineHeight: 1.05,
              color: "white",
              mb: 2,
            }}
          >
            {t("home.heroTitle1")}
            <br />
            <Box component="span" className="gradient-text">
              {t("home.heroTitle2")}
            </Box>
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: "rgba(255,255,255,0.55)", mb: 4, maxWidth: 420, lineHeight: 1.7, fontSize: 15 }}
          >
            {t("home.heroSubtitle")}
          </Typography>
          <Stack direction="row" spacing={2}>
            <Link href="/shop">
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ px: 4, py: 1.5, fontSize: 14, borderRadius: 99 }}
              >
                {t("home.shopNow")}
              </Button>
            </Link>
            <Link href="/shop?sort=newest">
              <Button
                variant="outlined"
                size="large"
                sx={{
                  px: 3, py: 1.5, fontSize: 14, borderRadius: 99,
                  color: "white", borderColor: "rgba(255,255,255,0.25)",
                  "&:hover": { borderColor: "rgba(255,255,255,0.5)", bgcolor: "rgba(255,255,255,0.05)" },
                }}
              >
                {t("home.newArrivals")}
              </Button>
            </Link>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
});

/* ── Categories ────────────────────────────────── */
const CategorySection = memo(function CategorySection({ categories }: { categories: Category[] }) {
  const { t } = useI18n();
  const parentCategories = categories.filter((c) => !c.parent_id);

  const categoryImages: Record<string, string> = {
    women: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600",
    men: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600",
    accessories: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600",
    shoes: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
      <Box sx={{ textAlign: "center", mb: 5 }}>
        <Typography
          sx={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: { xs: 28, md: 34 }, mb: 1 }}
        >
          {t("home.shopByCategory")}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t("home.browseCollections")}
        </Typography>
      </Box>
      <Grid container spacing={2.5}>
        {parentCategories.map((cat) => (
          <Grid item xs={6} md={3} key={cat.id}>
            <Link href={`/shop?category=${cat.slug}`} className="no-underline">
              <Card
                sx={{
                  position: "relative", overflow: "hidden", aspectRatio: "3/4",
                  borderRadius: 4, cursor: "pointer",
                  "&:hover img": { transform: "scale(1.08)" },
                  "&:hover .cat-overlay": { opacity: 0.5 },
                }}
              >
                <Image
                  src={categoryImages[cat.slug] || "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600"}
                  alt={cat.name}
                  fill
                  className="object-cover transition-transform duration-500"
                />
                <Box
                  className="cat-overlay"
                  sx={{
                    position: "absolute", inset: 0,
                    background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 60%)",
                    opacity: 0.6, transition: "opacity 0.3s",
                  }}
                />
                <Box sx={{ position: "absolute", bottom: 0, left: 0, right: 0, p: 2.5 }}>
                  <Typography variant="subtitle1" sx={{ color: "white", fontWeight: 700, fontSize: 16 }}>
                    {cat.name}
                  </Typography>
                </Box>
              </Card>
            </Link>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
});

/* ── Main page ─────────────────────────────────── */
export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useI18n();

  useEffect(() => {
    async function load() {
      try {
        const [featuredRes, catRes] = await Promise.all([
          productsApi.getFeatured(),
          categoriesApi.getAll(),
        ]);
        setFeatured(featuredRes.products);
        setCategories(catRes.categories);
      } catch (err) {
        console.error("Failed to load homepage data:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <>
      <HeroBanner />
      <CategorySection categories={categories} />

      <Box sx={{ bgcolor: "#fafafa", py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg">
          <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ mb: 4 }}>
            <Box>
              <Typography
                sx={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: { xs: 28, md: 34 } }}
              >
                {t("home.featured")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("home.handPicked")}
              </Typography>
            </Box>
            <Link href="/shop">
              <Button endIcon={<ArrowForwardIcon />} sx={{ fontSize: 13 }}>
                {t("home.viewAll")}
              </Button>
            </Link>
          </Stack>
          <ProductGrid products={featured} />
        </Container>
      </Box>
    </>
  );
}
