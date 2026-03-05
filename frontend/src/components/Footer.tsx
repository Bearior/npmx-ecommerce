"use client";

import { memo } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import InstagramIcon from "@mui/icons-material/Instagram";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { useI18n } from "@/libs/i18n";

function Footer() {
  const { t } = useI18n();

  const footerLinks = {
    [t("footer.shop")]: [
      { label: t("nav.women"), href: "/shop?category=women" },
      { label: t("nav.men"), href: "/shop?category=men" },
      { label: t("nav.accessories"), href: "/shop?category=accessories" },
      { label: t("home.newArrivals"), href: "/shop?sort=newest" },
    ],
    [t("footer.help")]: [
      { label: t("footer.contact"), href: "/contact" },
      { label: t("footer.faqs"), href: "/faq" },
      { label: t("footer.shippingPolicy"), href: "/shipping" },
      { label: t("footer.returns"), href: "/returns" },
    ],
  };

  const trustBadges = [
    { icon: <LocalShippingOutlinedIcon />, text: t("footer.freeShipping") },
    { icon: <VerifiedUserOutlinedIcon />, text: t("footer.secureCheckout") },
    { icon: <CreditCardIcon />, text: t("footer.easyReturns") },
  ];

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: "#0f0f14",
        color: "grey.500",
        mt: 10,
        pt: 6,
        pb: 4,
        borderTop: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={3} sx={{ mb: 5 }}>
          {trustBadges.map((item) => (
            <Grid item xs={4} key={item.text}>
              <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                <Box sx={{ color: "grey.600", display: "flex" }}>{item.icon}</Box>
                <Typography variant="caption" sx={{ color: "grey.500", fontWeight: 500 }}>
                  {item.text}
                </Typography>
              </Stack>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={4} alignItems="flex-start">
          <Grid item xs={12} md={5}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 900, letterSpacing: -1,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                mb: 1.5,
              }}
            >
              NPMX
            </Typography>
            <Typography variant="body2" sx={{ mb: 2.5, maxWidth: 280, lineHeight: 1.7, color: "grey.600" }}>
              {t("footer.tagline")}
            </Typography>
            <Stack direction="row" spacing={0.5}>
              {[FacebookIcon, TwitterIcon, InstagramIcon].map((Icon, i) => (
                <IconButton
                  key={i}
                  size="small"
                  sx={{
                    color: "grey.600", border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 2, width: 34, height: 34,
                    "&:hover": { color: "white", borderColor: "rgba(99,102,241,0.4)", bgcolor: "rgba(99,102,241,0.1)" },
                  }}
                >
                  <Icon sx={{ fontSize: 16 }} />
                </IconButton>
              ))}
            </Stack>
          </Grid>

          {Object.entries(footerLinks).map(([title, links]) => (
            <Grid item xs={6} md={2} key={title}>
              <Typography
                variant="overline"
                sx={{ color: "grey.400", fontWeight: 600, mb: 2, display: "block", fontSize: 11, letterSpacing: 1.5 }}
              >
                {title}
              </Typography>
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="no-underline">
                  <Typography
                    variant="body2"
                    sx={{
                      color: "grey.600", mb: 1, display: "block", fontSize: 13,
                      transition: "color 0.2s", "&:hover": { color: "grey.200" },
                    }}
                  >
                    {link.label}
                  </Typography>
                </Link>
              ))}
            </Grid>
          ))}

          <Grid item xs={12} md={3}>
            <Typography
              variant="overline"
              sx={{ color: "grey.400", fontWeight: 600, mb: 2, display: "block", fontSize: 11, letterSpacing: 1.5 }}
            >
              {t("footer.popular")}
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={0.8}>
              {["Sneakers", "Dresses", "T-Shirts", "Bags", "Watches"].map((tag) => (
                <Link key={tag} href={`/shop?search=${tag.toLowerCase()}`} className="no-underline">
                  <Chip
                    label={tag}
                    size="small"
                    sx={{
                      bgcolor: "rgba(255,255,255,0.04)", color: "grey.500",
                      border: "1px solid rgba(255,255,255,0.06)", fontSize: 12,
                      "&:hover": { bgcolor: "rgba(99,102,241,0.1)", color: "grey.300", borderColor: "rgba(99,102,241,0.3)" },
                    }}
                  />
                </Link>
              ))}
            </Stack>
          </Grid>
        </Grid>

        <Box sx={{ mt: 5, pt: 3, borderTop: "1px solid rgba(255,255,255,0.05)", textAlign: "center" }}>
          <Typography variant="caption" sx={{ color: "grey.700" }}>
            &copy; {new Date().getFullYear()} NPMX &middot; {t("footer.rights")}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

export default memo(Footer);
