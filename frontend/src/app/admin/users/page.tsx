"use client";

import { useState, useEffect, useCallback } from "react";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Avatar from "@mui/material/Avatar";
import Alert from "@mui/material/Alert";
import { adminApi } from "@/libs/api";
import { formatDate } from "@/libs/utils";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useI18n } from "@/libs/i18n";

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  avatar_url: string | null;
  created_at: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [newRole, setNewRole] = useState("");
  const [error, setError] = useState("");
  const { t } = useI18n();

  const fetchUsers = useCallback(async () => {
    try {
      const res = await adminApi.getUsers({ page: String(page + 1), limit: String(rowsPerPage) });
      setUsers(res.users || []);
      setTotal(res.pagination?.total || 0);
    } catch {
      /* empty */
    } finally {
      setIsLoading(false);
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleOpenDialog = (user: UserProfile) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setError("");
    setDialogOpen(true);
  };

  const handleUpdateRole = async () => {
    if (!selectedUser) return;
    try {
      await adminApi.updateUserRole(selectedUser.id, newRole);
      setDialogOpen(false);
      fetchUsers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  };

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
        Users
      </Typography>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("auth.email")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.role")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.date")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.actions")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>
                    <Box className="flex items-center gap-2">
                      <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: 14 }}>
                        {u.full_name?.charAt(0)?.toUpperCase() || "U"}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {u.full_name || "—"}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Chip
                      label={u.role}
                      color={u.role === "admin" ? "secondary" : "default"}
                      size="small"
                      sx={{ textTransform: "capitalize" }}
                    />
                  </TableCell>
                  <TableCell>{formatDate(u.created_at)}</TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => handleOpenDialog(u)}>
                      {t("admin.updateRole")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }}
        />
      </Card>

      {/* Role Update Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        {selectedUser && (
          <>
            <DialogTitle sx={{ fontWeight: 700 }}>
              {t("admin.updateRole")}
            </DialogTitle>
            <DialogContent>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              <Box sx={{ mt: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {selectedUser.full_name} ({selectedUser.email})
                </Typography>
                <FormControl fullWidth>
                  <InputLabel>{t("admin.role")}</InputLabel>
                  <Select
                    value={newRole}
                    label={t("admin.role")}
                    onChange={(e) => setNewRole(e.target.value)}
                  >
                    <MenuItem value="customer">{t("admin.customer")}</MenuItem>
                    <MenuItem value="admin">{t("admin.admin")}</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDialogOpen(false)}>{t("admin.cancel")}</Button>
              <Button
                variant="contained"
                onClick={handleUpdateRole}
                disabled={newRole === selectedUser.role}
              >
                Update
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
