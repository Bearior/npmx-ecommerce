"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Divider from "@mui/material/Divider";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import { useAuthStore, useCartStore } from "@/libs/store";
import { ordersApi } from "@/libs/api";
import { formatPrice } from "@/libs/utils";
import { useI18n } from "@/libs/i18n";

const steps_keys = ["checkout.shipping", "checkout.payment", "checkout.review"] as const;

interface ShippingInfo {
  fullName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { items, summary, fetchCart, clearCart } = useCartStore();
  const { t } = useI18n();

  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("credit_card");

  const [shipping, setShipping] = useState<ShippingInfo>({
    fullName: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "TH",
    phone: "",
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/checkout");
      return;
    }
    fetchCart();
  }, [isAuthenticated, router, fetchCart]);

  useEffect(() => {
    if (user) {
      setShipping((prev) => ({
        ...prev,
        fullName: user.full_name || "",
        phone: user.phone || "",
      }));
    }
  }, [user]);

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShipping((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const isShippingValid = () => {
    return (
      shipping.fullName.trim() &&
      shipping.address.trim() &&
      shipping.city.trim() &&
      shipping.state.trim() &&
      shipping.zipCode.trim() &&
      shipping.country.trim()
    );
  };

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    setError("");
    try {
      const res = await ordersApi.create({
        shipping_address: {
          full_name: shipping.fullName,
          address_line1: shipping.address,
          city: shipping.city,
          state: shipping.state,
          postal_code: shipping.zipCode,
          country: shipping.country,
          phone: shipping.phone,
        },
        payment_method: paymentMethod,
        notes: "",
      });
      setOrderNumber(res.order.order_number);
      setOrderComplete(true);
      clearCart();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to place order";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderComplete) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: "center" }}>
        <CheckCircleIcon sx={{ fontSize: 80, color: "success.main", mb: 2 }} />
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          {t("checkout.orderSuccess")}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
          {t("checkout.orderSuccessDesc")}
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
          {t("checkout.orderNumber")} #{orderNumber}
        </Typography>
        <Box className="flex gap-3 justify-center">
          <Link href="/account/orders">
            <Button variant="contained">{t("checkout.viewOrders")}</Button>
          </Link>
          <Link href="/shop">
            <Button variant="outlined">{t("cart.continueShopping")}</Button>
          </Link>
        </Box>
      </Container>
    );
  }

  if (items.length === 0 && !orderComplete) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5" sx={{ mb: 2 }}>
          {t("checkout.emptyCart")}
        </Typography>
        <Link href="/shop">
          <Button variant="contained">{t("checkout.shopNow")}</Button>
        </Link>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        {t("checkout.title")}
      </Typography>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps_keys.map((key) => (
          <Step key={key}>
            <StepLabel>{t(key)}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          {/* Step 0: Shipping */}
          {activeStep === 0 && (
            <Card>
              <CardContent>
                <Box className="flex items-center gap-2 mb-4">
                  <LocalShippingIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {t("checkout.shippingAddress")}
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label={t("checkout.fullName")}
                      name="fullName"
                      value={shipping.fullName}
                      onChange={handleShippingChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label={t("checkout.address")}
                      name="address"
                      value={shipping.address}
                      onChange={handleShippingChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t("checkout.city")}
                      name="city"
                      value={shipping.city}
                      onChange={handleShippingChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label={t("checkout.state")}
                      name="state"
                      value={shipping.state}
                      onChange={handleShippingChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label={t("checkout.zipCode")}
                      name="zipCode"
                      value={shipping.zipCode}
                      onChange={handleShippingChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t("checkout.country")}
                      name="country"
                      value={shipping.country}
                      onChange={handleShippingChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t("checkout.phoneOptional")}
                      name="phone"
                      value={shipping.phone}
                      onChange={handleShippingChange}
                    />
                  </Grid>
                </Grid>
                <Box className="flex justify-end mt-4">
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => setActiveStep(1)}
                    disabled={!isShippingValid()}
                  >
                    {t("checkout.continueToPayment")}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Step 1: Payment */}
          {activeStep === 1 && (
            <Card>
              <CardContent>
                <Box className="flex items-center gap-2 mb-4">
                  <CreditCardIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {t("checkout.paymentMethod")}
                  </Typography>
                </Box>
                <FormControl>
                  <FormLabel>{t("checkout.selectPayment")}</FormLabel>
                  <RadioGroup
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <FormControlLabel
                      value="credit_card"
                      control={<Radio />}
                      label={`${t("checkout.creditCard")} (Mock)`}
                    />
                    <FormControlLabel
                      value="debit_card"
                      control={<Radio />}
                      label={`${t("checkout.debitCard")} (Mock)`}
                    />
                    <FormControlLabel
                      value="bank_transfer"
                      control={<Radio />}
                      label={`${t("checkout.bankTransfer")} (Mock)`}
                    />
                  </RadioGroup>
                </FormControl>
                <Alert severity="info" sx={{ mt: 2 }}>
                  {t("checkout.demoNotice")}
                </Alert>
                <Box className="flex justify-between mt-4">
                  <Button onClick={() => setActiveStep(0)}>{t("checkout.back")}</Button>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => setActiveStep(2)}
                  >
                    {t("checkout.reviewOrder")}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Review */}
          {activeStep === 2 && (
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                  {t("checkout.reviewOrder")}
                </Typography>

                {/* Shipping summary */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    {t("checkout.shippingTo")}
                  </Typography>
                  <Typography variant="body2">{shipping.fullName}</Typography>
                  <Typography variant="body2">{shipping.address}</Typography>
                  <Typography variant="body2">
                    {shipping.city}, {shipping.state} {shipping.zipCode}
                  </Typography>
                  <Typography variant="body2">{shipping.country}</Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Payment summary */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    {t("checkout.paymentMethod")}
                  </Typography>
                  <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
                    {paymentMethod.replace("_", " ")}
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Items */}
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                  {t("checkout.items")} ({items.length})
                </Typography>
                {items.map((item) => (
                  <Box key={item.id} className="flex justify-between mb-2">
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.product?.name}
                      </Typography>
                      {item.variant && (
                        <Typography variant="caption" color="text.secondary">
                          {item.variant.name}
                        </Typography>
                      )}
                      <Typography variant="caption" display="block" color="text.secondary">
                        {t("checkout.qty")}: {item.quantity}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {formatPrice(item.total_price || 0)}
                    </Typography>
                  </Box>
                ))}

                <Box className="flex justify-between mt-4">
                  <Button onClick={() => setActiveStep(1)}>{t("checkout.back")}</Button>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handlePlaceOrder}
                    disabled={isSubmitting}
                    startIcon={isSubmitting ? <CircularProgress size={20} /> : undefined}
                  >
                    {isSubmitting ? t("checkout.placingOrder") : t("checkout.placeOrder")}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Summary sidebar */}
        <Grid item xs={12} md={4}>
          <Card sx={{ position: "sticky", top: 80 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                {t("checkout.orderSummary")}
              </Typography>
              <Box className="space-y-1 mb-2">
                {items.map((item) => (
                  <Box key={item.id} className="flex justify-between">
                    <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 180 }}>
                      {item.product?.name} × {item.quantity}
                    </Typography>
                    <Typography variant="body2">{formatPrice(item.total_price || 0)}</Typography>
                  </Box>
                ))}
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box className="space-y-1">
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("checkout.subtotal")}</Typography>
                  <Typography variant="body2">{formatPrice(summary.subtotal)}</Typography>
                </Box>
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("cart.shipping")}</Typography>
                  <Typography variant="body2">{summary.shipping === 0 ? t("cart.free") : formatPrice(summary.shipping)}</Typography>
                </Box>
                <Box className="flex justify-between">
                  <Typography variant="body2" color="text.secondary">{t("checkout.tax")}</Typography>
                  <Typography variant="body2">{formatPrice(summary.subtotal * 0.07)}</Typography>
                </Box>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box className="flex justify-between">
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{t("checkout.total")}</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main" }}>
                  {formatPrice(summary.total + summary.subtotal * 0.07)}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
