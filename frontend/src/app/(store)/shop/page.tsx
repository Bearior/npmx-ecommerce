"use client";

import { useState, useEffect, useCallback, Suspense, memo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Slider from "@mui/material/Slider";
import Chip from "@mui/material/Chip";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import TuneIcon from "@mui/icons-material/Tune";
import CloseIcon from "@mui/icons-material/Close";
import { productsApi, searchApi, categoriesApi } from "@/libs/api";
import type { Product, Category, PaginationMeta } from "@/types";
import ProductGrid from "@/components/ProductGrid";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useI18n } from "@/libs/i18n";

/* ── Filter Sidebar ───────────────────────────── */
const FilterPanel = memo(function FilterPanel({
  categories,
  categorySlug,
  priceRange,
  setPriceRange,
  updateQuery,
  onPriceCommit,
}: {
  categories: Category[];
  categorySlug: string;
  priceRange: [number, number];
  setPriceRange: (v: [number, number]) => void;
  updateQuery: (key: string, value: string) => void;
  onPriceCommit: () => void;
}) {
  const { t } = useI18n();
  return (
    <Box sx={{ pr: { md: 2 } }}>
      <Typography
        variant="overline"
        sx={{ fontWeight: 600, fontSize: 11, letterSpacing: 1.5, mb: 1.5, display: "block", color: "text.secondary" }}
      >
        {t("shop.categories")}
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={0.8} sx={{ mb: 4 }}>
        <Chip
          label={t("shop.all")}
          variant={!categorySlug ? "filled" : "outlined"}
          color={!categorySlug ? "primary" : "default"}
          size="small"
          onClick={() => updateQuery("category", "")}
          sx={{ borderRadius: 2 }}
        />
        {categories.map((cat) => (
          <Box key={cat.id} sx={{ display: "contents" }}>
            <Chip
              label={cat.name}
              variant={categorySlug === cat.slug ? "filled" : "outlined"}
              color={categorySlug === cat.slug ? "primary" : "default"}
              size="small"
              onClick={() => updateQuery("category", cat.slug)}
              sx={{ borderRadius: 2 }}
            />
            {cat.subcategories?.map((sub) => (
              <Chip
                key={sub.id}
                label={sub.name}
                variant={categorySlug === sub.slug ? "filled" : "outlined"}
                color={categorySlug === sub.slug ? "primary" : "default"}
                size="small"
                onClick={() => updateQuery("category", sub.slug)}
                sx={{ borderRadius: 2 }}
              />
            ))}
          </Box>
        ))}
      </Stack>

      <Typography
        variant="overline"
        sx={{ fontWeight: 600, fontSize: 11, letterSpacing: 1.5, mb: 1, display: "block", color: "text.secondary" }}
      >
        {t("shop.priceRange")}
      </Typography>
      <Box sx={{ px: 1 }}>
        <Slider
          value={priceRange}
          onChange={(_e, value) => setPriceRange(value as [number, number])}
          onChangeCommitted={onPriceCommit}
          valueLabelDisplay="auto"
          valueLabelFormat={(v) => `฿${v}`}
          min={0}
          max={15000}
          sx={{
            "& .MuiSlider-thumb": { width: 16, height: 16 },
            "& .MuiSlider-track": { height: 3 },
            "& .MuiSlider-rail": { height: 3 },
          }}
        />
        <Stack direction="row" justifyContent="space-between">
          <Typography variant="caption" color="text.disabled">฿{priceRange[0]}</Typography>
          <Typography variant="caption" color="text.disabled">฿{priceRange[1]}</Typography>
        </Stack>
      </Box>
    </Box>
  );
});

/* ── Shop Content ─────────────────────────────── */
function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { t } = useI18n();

  const q = searchParams.get("q") || "";
  const categorySlug = searchParams.get("category") || "";
  const sortParam = searchParams.get("sort") || "newest";
  const pageParam = parseInt(searchParams.get("page") || "1");

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 15000]);
  const [sort, setSort] = useState(sortParam);
  const [page, setPage] = useState(pageParam);
  const [filterDrawer, setFilterDrawer] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {
        page: page.toString(),
        limit: "20",
        sort,
      };

      if (priceRange[0] > 0) params.min_price = priceRange[0].toString();
      if (priceRange[1] < 15000) params.max_price = priceRange[1].toString();

      let result;
      if (q) {
        params.q = q;
        if (categorySlug) params.category = categorySlug;
        result = await searchApi.search(params);
      } else if (categorySlug) {
        result = await categoriesApi.getProducts(categorySlug, params);
      } else {
        if (categorySlug) params.category = categorySlug;
        result = await productsApi.getProducts(params);
      }

      setProducts(result.products);
      setPagination(result.pagination);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [q, categorySlug, sort, page, priceRange]);

  useEffect(() => {
    categoriesApi.getTree().then((r) => setCategories(r.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateQuery = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/shop?${params.toString()}`);
  }, [searchParams, router]);

  const handlePriceCommit = useCallback(() => {
    setPage(1);
    fetchProducts();
  }, [fetchProducts]);

  const filterPanel = (
    <FilterPanel
      categories={categories}
      categorySlug={categorySlug}
      priceRange={priceRange}
      setPriceRange={setPriceRange}
      updateQuery={updateQuery}
      onPriceCommit={handlePriceCommit}
    />
  );

  const title = q
    ? `${t("shop.resultsFor")} "${q}"`
    : categorySlug
      ? categorySlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      : t("shop.allProducts");

  return (
    <Box sx={{ bgcolor: "#fafafa", minHeight: "80vh" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
          <Box>
            <Typography
              sx={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: { xs: 24, md: 30 } }}
            >
              {title}
            </Typography>
            {pagination && (
              <Typography variant="caption" color="text.disabled">
                {pagination.total} {t("shop.products")}
              </Typography>
            )}
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            {isMobile && (
              <Button
                startIcon={<TuneIcon />}
                size="small"
                variant="outlined"
                sx={{ borderRadius: 2, fontSize: 12 }}
                onClick={() => setFilterDrawer(true)}
              >
                {t("shop.filters")}
              </Button>
            )}
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <Select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  updateQuery("sort", e.target.value);
                }}
                displayEmpty
                sx={{ fontSize: 13, borderRadius: 2, bgcolor: "white" }}
              >
                <MenuItem value="newest">{t("shop.newest")}</MenuItem>
                <MenuItem value="price-asc">{t("shop.priceLowHigh")}</MenuItem>
                <MenuItem value="price-desc">{t("shop.priceHighLow")}</MenuItem>
                <MenuItem value="name">{t("shop.nameAZ")}</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        <Grid container spacing={3}>
          {!isMobile && (
            <Grid item md={2.5}>
              <Box sx={{ position: "sticky", top: 80 }}>
                {filterPanel}
              </Box>
            </Grid>
          )}

          <Grid item xs={12} md={9.5}>
            {loading ? (
              <LoadingSpinner />
            ) : (
              <>
                <ProductGrid products={products} emptyMessage={t("shop.noProducts")} />
                {pagination && pagination.totalPages > 1 && (
                  <Stack alignItems="center" sx={{ mt: 5 }}>
                    <Pagination
                      count={pagination.totalPages}
                      page={page}
                      onChange={(_e, p) => {
                        setPage(p);
                        updateQuery("page", p.toString());
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      color="primary"
                      shape="rounded"
                    />
                  </Stack>
                )}
              </>
            )}
          </Grid>
        </Grid>
      </Container>

      <Drawer
        anchor="bottom"
        open={filterDrawer}
        onClose={() => setFilterDrawer(false)}
        PaperProps={{
          sx: { borderRadius: "20px 20px 0 0", maxHeight: "70vh", px: 3, py: 2 },
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t("shop.filters")}
          </Typography>
          <IconButton size="small" onClick={() => setFilterDrawer(false)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
        {filterPanel}
      </Drawer>
    </Box>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<LoadingSpinner fullPage />}>
      <ShopContent />
    </Suspense>
  );
}
