"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Link from "next/link";
import { useAuthStore } from "@/libs/store";
import { authApi } from "@/libs/api";
import { useI18n } from "@/libs/i18n";

export default function AccountPage() {
  const router = useRouter();
  const { isAuthenticated, user, logout, setUser } = useAuthStore();
  const { t } = useI18n();

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
  });
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [error, setError] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "" });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/account");
      return;
    }
    if (user) {
      setFormData({
        full_name: user.full_name || "",
        phone: user.phone || "",
      });
    }
  }, [isAuthenticated, user, router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setError("");
    try {
      await authApi.updateProfile(formData);
      if (user) {
        const updated = { ...user, ...formData };
        setUser(updated);
        localStorage.setItem("npmx-user", JSON.stringify(updated));
      }
      setSnackbar({ open: true, message: t("account.profileUpdated") });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setError(t("account.passwordsNotMatch"));
      return;
    }
    setIsChangingPassword(true);
    setError("");
    try {
      await authApi.changePassword(passwords.new);
      setPasswords({ current: "", new: "", confirm: "" });
      setSnackbar({ open: true, message: t("account.passwordChanged") });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Password change failed");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!isAuthenticated) return null;

  return (
    <Box sx={{ bgcolor: "#fafafa", minHeight: "80vh" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        {/* Header */}
        <Typography
          sx={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: { xs: 24, md: 30 }, mb: 4 }}
        >
          {t("account.title")}
        </Typography>

        <Grid container spacing={3}>
          {/* Sidebar */}
          <Grid item xs={12} md={3}>
            <Card
              sx={{
                border: "1px solid",
                borderColor: "rgba(0,0,0,0.06)",
                boxShadow: "none",
                borderRadius: 3,
                overflow: "hidden",
              }}
            >
              <Box sx={{ p: 3, textAlign: "center" }}>
                <Avatar
                  sx={{
                    width: 64,
                    height: 64,
                    mx: "auto",
                    mb: 1.5,
                    bgcolor: "primary.main",
                    fontSize: 24,
                    fontWeight: 700,
                  }}
                >
                  {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
                </Avatar>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: 15 }}>
                  {user?.full_name || "User"}
                </Typography>
                <Typography variant="caption" color="text.disabled">
                  {user?.email}
                </Typography>
              </Box>
              <Divider />
              <List sx={{ px: 1, py: 1 }}>
                <ListItemButton selected sx={{ borderRadius: 2, mb: 0.5, "&.Mui-selected": { bgcolor: "rgba(99,102,241,0.08)", color: "primary.main" } }}>
                  <ListItemIcon sx={{ minWidth: 36 }}><PersonOutlineIcon fontSize="small" /></ListItemIcon>
                  <ListItemText primary={t("account.profile")} primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }} />
                </ListItemButton>
                <Link href="/account/orders" className="no-underline text-inherit">
                  <ListItemButton sx={{ borderRadius: 2, mb: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}><ShoppingBagOutlinedIcon fontSize="small" /></ListItemIcon>
                    <ListItemText primary={t("account.orders")} primaryTypographyProps={{ fontSize: 14 }} />
                  </ListItemButton>
                </Link>
                <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
                  <ListItemText primary={t("account.signOut")} primaryTypographyProps={{ fontSize: 14, color: "error.main" }} />
                </ListItemButton>
              </List>
            </Card>
          </Grid>

          {/* Main content */}
          <Grid item xs={12} md={9}>
            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError("")}>
                {error}
              </Alert>
            )}

            {/* Profile form */}
            <Card
              sx={{
                mb: 3,
                border: "1px solid",
                borderColor: "rgba(0,0,0,0.06)",
                boxShadow: "none",
                borderRadius: 3,
              }}
            >
              <Box sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
                  <PersonOutlineIcon sx={{ color: "primary.main", fontSize: 20 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: 16 }}>
                    {t("account.profileInfo")}
                  </Typography>
                </Stack>
                <form onSubmit={handleUpdateProfile}>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t("checkout.fullName")}
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label={t("account.email")} value={user?.email || ""} disabled size="small" />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t("account.phone")}
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        size="small"
                      />
                    </Grid>
                  </Grid>
                  <Stack direction="row" justifyContent="flex-end" sx={{ mt: 3 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={isUpdating}
                      sx={{ borderRadius: 99, px: 3, fontSize: 13 }}
                    >
                      {isUpdating ? t("account.saving") : t("account.saveChanges")}
                    </Button>
                  </Stack>
                </form>
              </Box>
            </Card>

            {/* Change Password */}
            <Card
              sx={{
                border: "1px solid",
                borderColor: "rgba(0,0,0,0.06)",
                boxShadow: "none",
                borderRadius: 3,
              }}
            >
              <Box sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
                  <LockOutlinedIcon sx={{ color: "primary.main", fontSize: 20 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: 16 }}>
                    {t("account.changePassword")}
                  </Typography>
                </Stack>
                <form onSubmit={handleChangePassword}>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t("account.currentPassword")}
                        type="password"
                        value={passwords.current}
                        onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                        required
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t("account.newPassword")}
                        type="password"
                        value={passwords.new}
                        onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                        required
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t("account.confirmNewPassword")}
                        type="password"
                        value={passwords.confirm}
                        onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                        required
                        size="small"
                      />
                    </Grid>
                  </Grid>
                  <Stack direction="row" justifyContent="flex-end" sx={{ mt: 3 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={isChangingPassword}
                      sx={{ borderRadius: 99, px: 3, fontSize: 13 }}
                    >
                      {isChangingPassword ? t("account.updating") : t("account.updatePassword")}
                    </Button>
                  </Stack>
                </form>
              </Box>
            </Card>
          </Grid>
        </Grid>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          message={snackbar.message}
        />
      </Container>
    </Box>
  );
}
