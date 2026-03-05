"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import Alert from "@mui/material/Alert";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useAuthStore } from "@/libs/store";
import { ordersApi } from "@/libs/api";
import { formatPrice, formatDate, getStatusColor } from "@/libs/utils";
import { Order } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useI18n } from "@/libs/i18n";

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const { t } = useI18n();

  const fetchOrders = useCallback(async () => {
    try {
      const res = await ordersApi.getOrders();
      setOrders(res.orders || []);
    } catch {
      /* empty */
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/account/orders");
      return;
    }
    fetchOrders();
  }, [isAuthenticated, router, fetchOrders]);

  const handleViewOrder = async (orderId: string) => {
    try {
      const res = await ordersApi.getById(orderId);
      setSelectedOrder(res.order);
      setDialogOpen(true);
    } catch {
      /* empty */
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancelError("");
    try {
      await ordersApi.cancel(orderId);
      setDialogOpen(false);
      setSelectedOrder(null);
      fetchOrders();
    } catch (err: unknown) {
      setCancelError(err instanceof Error ? err.message : "Cancel failed");
    }
  };

  if (!isAuthenticated) return null;
  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box className="flex items-center gap-2 mb-3">
        <Link href="/account">
          <Button startIcon={<ArrowBackIcon />} size="small">
            {t("account.profile")}
          </Button>
        </Link>
      </Box>

      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        {t("orders.myOrders")}
      </Typography>

      {orders.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
              {t("account.noOrders")}
            </Typography>
            <Link href="/shop">
              <Button variant="contained">{t("account.startShopping")}</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{t("orders.orderNumber")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("orders.date")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("orders.items")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("orders.total")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("orders.status")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t("orders.actions")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{order.order_number}</TableCell>
                  <TableCell>{formatDate(order.created_at)}</TableCell>
                  <TableCell>{order.items?.length || 0}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{formatPrice(order.total)}</TableCell>
                  <TableCell>
                    <Chip
                      label={order.status.replace("_", " ")}
                      color={getStatusColor(order.status) as "default" | "warning" | "info" | "success" | "error"}
                      size="small"
                      sx={{ textTransform: "capitalize" }}
                    />
                  </TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => handleViewOrder(order.id)}>
                      {t("orders.view")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Order Detail Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        {selectedOrder && (
          <>
            <DialogTitle sx={{ fontWeight: 700 }}>
              {t("orders.orderNumber")} {selectedOrder.order_number}
            </DialogTitle>
            <DialogContent dividers>
              {cancelError && (
                <Alert severity="error" sx={{ mb: 2 }}>{cancelError}</Alert>
              )}
              <Box className="space-y-3">
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("orders.status")}</Typography>
                  <Chip
                    label={selectedOrder.status.replace("_", " ")}
                    color={getStatusColor(selectedOrder.status) as "default" | "warning" | "info" | "success" | "error"}
                    size="small"
                    sx={{ textTransform: "capitalize" }}
                  />
                </Box>
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("orders.date")}</Typography>
                  <Typography variant="body2">{formatDate(selectedOrder.created_at)}</Typography>
                </Box>
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("orders.payment")}</Typography>
                  <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
                    {selectedOrder.payment_method?.replace("_", " ")}
                  </Typography>
                </Box>

                <Divider />

                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{t("orders.items")}</Typography>
                {selectedOrder.items?.map((item, idx) => (
                  <Box key={idx} className="flex justify-between">
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.product_name}
                      </Typography>
                      {item.product?.slug && (
                        <Typography variant="caption" color="text.secondary">
                          SKU: {item.product_sku}
                        </Typography>
                      )}
                      <Typography variant="caption" display="block" color="text.secondary">
                        {t("orders.qty")}: {item.quantity} × {formatPrice(item.unit_price)}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {formatPrice(item.total_price)}
                    </Typography>
                  </Box>
                ))}

                <Divider />

                <Box className="space-y-1">
                  <Box className="flex justify-between">
                    <Typography variant="body2" color="text.secondary">{t("orders.subtotal")}</Typography>
                    <Typography variant="body2">{formatPrice(selectedOrder.subtotal)}</Typography>
                  </Box>
                  <Box className="flex justify-between">
                    <Typography variant="body2" color="text.secondary">{t("orders.shipping")}</Typography>
                    <Typography variant="body2">
                      {selectedOrder.shipping_cost === 0 ? t("cart.free") : formatPrice(selectedOrder.shipping_cost)}
                    </Typography>
                  </Box>
                  <Box className="flex justify-between">
                    <Typography variant="body2" color="text.secondary">{t("orders.tax")}</Typography>
                    <Typography variant="body2">{formatPrice(selectedOrder.tax_amount)}</Typography>
                  </Box>
                  <Box className="flex justify-between">
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{t("orders.total")}</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main" }}>
                      {formatPrice(selectedOrder.total)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions>
              {(selectedOrder.status === "pending" || selectedOrder.status === "confirmed") && (
                <Button color="error" onClick={() => handleCancelOrder(selectedOrder.id)}>
                  {t("account.cancelOrder")}
                </Button>
              )}
              <Button onClick={() => setDialogOpen(false)}>{t("common.close")}</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
}
