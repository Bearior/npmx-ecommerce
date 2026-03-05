"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Avatar from "@mui/material/Avatar";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import DashboardIcon from "@mui/icons-material/Dashboard";
import InventoryIcon from "@mui/icons-material/Inventory";
import CategoryIcon from "@mui/icons-material/Category";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PeopleIcon from "@mui/icons-material/People";
import StorefrontIcon from "@mui/icons-material/Storefront";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import TranslateIcon from "@mui/icons-material/Translate";
import { useAuthStore } from "@/libs/store";
import { useI18n } from "@/libs/i18n";

const drawerWidth = 260;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuthStore();
  const { t, locale, setLocale } = useI18n();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: t("admin.dashboard"), path: "/admin", icon: <DashboardIcon /> },
    { label: t("admin.products"), path: "/admin/products", icon: <InventoryIcon /> },
    { label: t("admin.categories"), path: "/admin/categories", icon: <CategoryIcon /> },
    { label: t("admin.orders"), path: "/admin/orders", icon: <ShoppingCartIcon /> },
    { label: t("admin.users"), path: "/admin/users", icon: <PeopleIcon /> },
  ];

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/admin");
      return;
    }
    if (user && user.role !== "admin") {
      router.push("/");
    }
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!isAuthenticated || (user && user.role !== "admin")) return null;

  const drawerContent = (
    <>
      <Box sx={{ p: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/admin" className="no-underline">
          <Typography variant="h6" sx={{ fontWeight: 800, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: -0.5 }}>
            NPMX Admin
          </Typography>
        </Link>
        {isMobile && (
          <IconButton onClick={() => setMobileOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        )}
      </Box>
      <Divider />
      <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link key={item.path} href={item.path} className="no-underline text-inherit">
              <ListItemButton
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  "&.Mui-selected": {
                    bgcolor: "rgba(99, 102, 241, 0.08)",
                    color: "#6366f1",
                    "& .MuiListItemIcon-root": { color: "#6366f1" },
                    "&:hover": { bgcolor: "rgba(99, 102, 241, 0.12)" },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14, fontWeight: isActive ? 600 : 500 }} />
              </ListItemButton>
            </Link>
          );
        })}
      </List>
      <Divider />
      <List sx={{ px: 1.5, py: 1 }}>
        <Link href="/" className="no-underline text-inherit">
          <ListItemButton sx={{ borderRadius: 2 }}>
            <ListItemIcon sx={{ minWidth: 40 }}><StorefrontIcon /></ListItemIcon>
            <ListItemText primary={t("admin.viewStore")} primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} />
          </ListItemButton>
        </Link>
        <ListItemButton
          sx={{ borderRadius: 2 }}
          onClick={() => setLocale(locale === "th" ? "en" : "th")}
        >
          <ListItemIcon sx={{ minWidth: 40 }}><TranslateIcon /></ListItemIcon>
          <ListItemText primary={locale === "th" ? "English" : "ภาษาไทย"} primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} />
        </ListItemButton>
      </List>
      <Box sx={{ p: 2, borderTop: "1px solid", borderColor: "divider" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: "#6366f1", fontSize: 14 }}>
            {user?.full_name?.charAt(0)?.toUpperCase() || "A"}
          </Avatar>
          <Box sx={{ overflow: "hidden" }}>
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.full_name || "Admin"}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11, display: "block" }}>
              {user?.email}
            </Typography>
          </Box>
        </Box>
      </Box>
    </>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {isMobile && (
        <AppBar position="fixed" sx={{ bgcolor: "white", color: "text.primary", boxShadow: "0 1px 3px rgba(0,0,0,0.08)", zIndex: (t) => t.zIndex.drawer + 1 }}>
          <Toolbar>
            <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ mr: 1 }}><MenuIcon /></IconButton>
            <Typography variant="h6" sx={{ fontWeight: 700, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              NPMX Admin
            </Typography>
          </Toolbar>
        </AppBar>
      )}

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ "& .MuiDrawer-paper": { width: drawerWidth, borderRight: "none", boxShadow: "4px 0 24px rgba(0,0,0,0.08)" } }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              position: "fixed",
              top: 0,
              left: 0,
              height: "100vh",
              overflowY: "auto",
              borderRight: "1px solid",
              borderColor: "divider",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: "#f8fafc",
          minHeight: "100vh",
          ml: { md: `${drawerWidth}px` },
          p: { xs: 2, sm: 3 },
          pt: { xs: isMobile ? 10 : 3, sm: 3 },
          width: { xs: "100%", md: `calc(100% - ${drawerWidth}px)` },
          overflowY: "auto",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
