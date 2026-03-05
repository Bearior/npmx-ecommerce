"use client";

import { useState, memo, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import Divider from "@mui/material/Divider";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import TranslateIcon from "@mui/icons-material/Translate";
import { useAuthStore, useCartStore } from "@/libs/store";
import { useI18n } from "@/libs/i18n";
import SearchBar from "./SearchBar";

function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const { t, locale, setLocale } = useI18n();

  const navLinks = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.shop"), href: "/shop" },
    { label: t("nav.women"), href: "/shop?category=women" },
    { label: t("nav.men"), href: "/shop?category=men" },
    { label: t("nav.accessories"), href: "/shop?category=accessories" },
  ];

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleUserMenu = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const handleLogout = useCallback(async () => {
    handleCloseMenu();
    await logout();
    window.location.href = "/";
  }, [logout, handleCloseMenu]);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "th" ? "en" : "th");
  }, [locale, setLocale]);

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(12px) saturate(180%)",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "rgba(0,0,0,0.06)",
        }}
      >
        <Toolbar
          sx={{
            maxWidth: 1280,
            mx: "auto",
            width: "100%",
            px: { xs: 2, sm: 3 },
            minHeight: { xs: 56, sm: 64 },
          }}
        >
          <IconButton
            edge="start"
            sx={{ display: { md: "none" }, mr: 0.5 }}
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon />
          </IconButton>

          <Link href="/" className="no-underline">
            <Typography
              variant="h6"
              sx={{
                fontWeight: 900,
                fontSize: { xs: 20, sm: 22 },
                letterSpacing: -1,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              NPMX
            </Typography>
          </Link>

          <Box sx={{ display: { xs: "none", md: "flex" }, ml: 5, gap: 0.5 }}>
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="no-underline">
                <Button
                  size="small"
                  sx={{
                    color: pathname === link.href ? "primary.main" : "text.secondary",
                    fontWeight: pathname === link.href ? 600 : 500,
                    fontSize: 14,
                    px: 1.5,
                    borderRadius: 2,
                    "&:hover": { color: "primary.main", bgcolor: "rgba(99, 102, 241, 0.04)" },
                  }}
                >
                  {link.label}
                </Button>
              </Link>
            ))}
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: { xs: "none", md: "block" }, mr: 1, width: 240 }}>
            <SearchBar />
          </Box>

          <IconButton sx={{ display: { md: "none" } }} onClick={() => setSearchOpen(!searchOpen)}>
            {searchOpen ? <CloseIcon fontSize="small" /> : <SearchIcon fontSize="small" />}
          </IconButton>

          <IconButton onClick={toggleLocale} size="small" sx={{ mx: 0.5 }} title={locale === "th" ? "English" : "ภาษาไทย"}>
            <TranslateIcon fontSize="small" />
          </IconButton>

          <IconButton sx={{ display: { xs: "none", sm: "inline-flex" } }}>
            <FavoriteBorderIcon fontSize="small" />
          </IconButton>

          <Link href="/cart">
            <IconButton>
              <Badge
                badgeContent={cartCount}
                color="primary"
                sx={{ "& .MuiBadge-badge": { fontSize: 10, height: 18, minWidth: 18 } }}
              >
                <ShoppingBagOutlinedIcon fontSize="small" />
              </Badge>
            </IconButton>
          </Link>

          {isAuthenticated ? (
            <>
              <IconButton onClick={handleUserMenu} sx={{ ml: 0.5 }}>
                <Avatar
                  sx={{ width: 30, height: 30, bgcolor: "primary.main", fontSize: 13, fontWeight: 700 }}
                >
                  {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleCloseMenu}
                PaperProps={{
                  sx: {
                    mt: 1, minWidth: 200, borderRadius: 3,
                    boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
                    border: "1px solid rgba(0,0,0,0.05)",
                  },
                }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              >
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{user?.full_name || "User"}</Typography>
                  <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
                </Box>
                <Divider />
                <Link href="/account" className="no-underline text-inherit">
                  <MenuItem onClick={handleCloseMenu} sx={{ py: 1.2, fontSize: 14 }}>
                    <ListItemIcon><PersonOutlineIcon fontSize="small" /></ListItemIcon>
                    {t("nav.myAccount")}
                  </MenuItem>
                </Link>
                <Link href="/account/orders" className="no-underline text-inherit">
                  <MenuItem onClick={handleCloseMenu} sx={{ py: 1.2, fontSize: 14 }}>
                    <ListItemIcon><ShoppingBagIcon fontSize="small" /></ListItemIcon>
                    {t("nav.myOrders")}
                  </MenuItem>
                </Link>
                {user?.role === "admin" && (
                  <Link href="/admin" className="no-underline text-inherit">
                    <MenuItem onClick={handleCloseMenu} sx={{ py: 1.2, fontSize: 14 }}>
                      <ListItemIcon><AdminPanelSettingsOutlinedIcon fontSize="small" /></ListItemIcon>
                      {t("nav.adminPanel")}
                    </MenuItem>
                  </Link>
                )}
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ py: 1.2, fontSize: 14, color: "error.main" }}>
                  <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
                  {t("nav.signOut")}
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Link href="/login" className="no-underline">
              <Button variant="contained" size="small" sx={{ ml: 1, px: 2.5, fontSize: 13, borderRadius: 99 }}>
                {t("nav.signIn")}
              </Button>
            </Link>
          )}
        </Toolbar>

        {searchOpen && (
          <Box sx={{ display: { md: "none" }, px: 2, pb: 2 }}>
            <SearchBar />
          </Box>
        )}
      </AppBar>

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 300, borderRadius: "0 16px 16px 0" } }}
      >
        <Box sx={{ pt: 2 }}>
          <Box sx={{ px: 3, pb: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: -1 }} className="gradient-text">
              NPMX
            </Typography>
            <IconButton onClick={() => setMobileOpen(false)} size="small">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
          <Divider />
          <List sx={{ px: 1.5, py: 1 }}>
            {navLinks.map((link) => (
              <ListItem key={link.href} disablePadding>
                <Link href={link.href} className="no-underline text-inherit w-full" onClick={() => setMobileOpen(false)}>
                  <ListItemButton
                    selected={pathname === link.href}
                    sx={{
                      borderRadius: 2, mb: 0.5,
                      "&.Mui-selected": { bgcolor: "rgba(99,102,241,0.08)", color: "primary.main" },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      {link.label === t("nav.home") ? <HomeOutlinedIcon fontSize="small" /> : <StorefrontOutlinedIcon fontSize="small" />}
                    </ListItemIcon>
                    <ListItemText primary={link.label} primaryTypographyProps={{ fontSize: 14, fontWeight: pathname === link.href ? 600 : 500 }} />
                  </ListItemButton>
                </Link>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
}

export default memo(Navbar);
