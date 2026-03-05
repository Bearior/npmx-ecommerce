"use client";

import { useState, useEffect, useCallback } from "react";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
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
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Divider from "@mui/material/Divider";
import Alert from "@mui/material/Alert";
import { adminApi } from "@/libs/api";
import { formatPrice, formatDate, getStatusColor } from "@/libs/utils";
import { Order } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useI18n } from "@/libs/i18n";

const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [error, setError] = useState("");
  const { t } = useI18n();

  const fetchOrders = useCallback(async () => {
    try {
      const params: Record<string, string> = { page: String(page + 1), limit: String(rowsPerPage) };
      if (statusFilter) params.status = statusFilter;
      const res = await adminApi.getOrders(params);
      setOrders(res.orders || []);
      setTotal(res.pagination?.total || 0);
    } catch {
      /* empty */
    } finally {
      setIsLoading(false);
    }
  }, [page, rowsPerPage, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setError("");
    setDialogOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return;
    try {
      await adminApi.updateOrderStatus(selectedOrder.id, { status: newStatus });
      setDialogOpen(false);
      fetchOrders();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  };

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <Box>
      <Box className="flex items-center justify-between mb-4">
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Orders
        </Typography>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>{t("admin.status")}</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
          >
            <MenuItem value="">All</MenuItem>
            {statuses.map((s) => (
              <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>
                {s}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{t("orders.orderNumber")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.customer")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.date")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("orders.items")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.total")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.status")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("admin.actions")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{order.order_number}</TableCell>
                  <TableCell>{order.user?.full_name || order.user?.email || "-"}</TableCell>
                  <TableCell>{formatDate(order.created_at)}</TableCell>
                  <TableCell>{order.items?.length || 0}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{formatPrice(order.total)}</TableCell>
                  <TableCell>
                    <Chip
                      label={order.status}
                      color={getStatusColor(order.status) as "default" | "warning" | "info" | "success" | "error"}
                      size="small"
                      sx={{ textTransform: "capitalize" }}
                    />
                  </TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => handleViewOrder(order)}>
                      Manage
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

      {/* Order Detail & Status Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        {selectedOrder && (
          <>
            <DialogTitle sx={{ fontWeight: 700 }}>
              Order #{selectedOrder.order_number}
            </DialogTitle>
            <DialogContent dividers>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              <Box className="space-y-2 mb-3">
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("admin.customer")}</Typography>
                  <Typography variant="body2">
                    {selectedOrder.user?.full_name || selectedOrder.user?.email}
                  </Typography>
                </Box>
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("admin.date")}</Typography>
                  <Typography variant="body2">{formatDate(selectedOrder.created_at)}</Typography>
                </Box>
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("orders.payment")}</Typography>
                  <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
                    {selectedOrder.payment_method?.replace("_", " ")}
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>{t("orders.items")}</Typography>
              {selectedOrder.items?.map((item, idx) => (
                <Box key={idx} className="flex justify-between mb-1">
                  <Typography variant="body2">
                    {item.product_name} × {item.quantity}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {formatPrice(item.total_price)}
                  </Typography>
                </Box>
              ))}

              <Divider sx={{ my: 2 }} />

              <Box className="flex justify-between mb-3">
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{t("admin.total")}</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main" }}>
                  {formatPrice(selectedOrder.total)}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <FormControl fullWidth>
                <InputLabel>{t("admin.updateStatus")}</InputLabel>
                <Select
                  value={newStatus}
                  label={t("admin.updateStatus")}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  {statuses.map((s) => (
                    <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>
                      {s}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDialogOpen(false)}>{t("admin.cancel")}</Button>
              <Button
                variant="contained"
                onClick={handleUpdateStatus}
                disabled={newStatus === selectedOrder.status}
              >
                {t("admin.updateStatus")}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
