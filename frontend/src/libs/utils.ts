/**
 * Format price to display currency
 */
export function formatPrice(price: number, currency = "THB"): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

/**
 * Format date to readable string
 */
export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(dateStr));
}

/**
 * Format date with time
 */
export function formatDateTime(dateStr: string): string {
  return new Intl.DateTimeFormat("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

/**
 * Get the effective price (discount or regular)
 */
export function getEffectivePrice(price: number, discountPrice: number | null): number {
  return discountPrice != null && discountPrice < price ? discountPrice : price;
}

/**
 * Calculate discount percentage
 */
export function getDiscountPercent(price: number, discountPrice: number | null): number {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

/**
 * Get primary image URL from product images array
 */
export function getPrimaryImage(images?: { url: string; is_primary: boolean }[]): string {
  if (!images?.length) return "/placeholder-product.svg";
  const primary = images.find((img) => img.is_primary);
  return primary?.url || images[0].url;
}

/**
 * Get order status color for MUI chip
 */
export function getStatusColor(
  status: string
): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" {
  const map: Record<string, "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"> = {
    pending: "warning",
    confirmed: "info",
    processing: "primary",
    shipped: "secondary",
    delivered: "success",
    cancelled: "error",
    refunded: "default",
    paid: "success",
    failed: "error",
  };
  return map[status] || "default";
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}

/**
 * Generate a slug from text
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number) {
  let timer: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
