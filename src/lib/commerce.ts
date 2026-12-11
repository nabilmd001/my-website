import type { DeliverySettings, OrderItem, PaymentMethod, PaymentStatus, Product } from '../types/domain';

export const BANGLADESH_DISTRICTS: string[] = [
  'Dhaka',
  'Gazipur',
  'Narayanganj',
  'Savar / Keraniganj',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Rangpur',
  'Barishal',
  'Mymensingh',
  'Cumilla',
  'Bogura',
  'Cox\'s Bazar',
  'Jashore',
];

export const DEFAULT_DELIVERY_SETTINGS: DeliverySettings = {
  dhakaMetroFee: 80,
  dhakaSuburbFee: 120,
  outsideDhakaFee: 150,
  freeDeliveryThreshold: 25000,
  estimatedDaysDhaka: '24–48 Hours',
  estimatedDaysNationwide: '2–4 Business Days',
};

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `৳${safe.toLocaleString('en-BD')}`;
}

export function getEffectiveUnitPrice(product: Pick<Product, 'price' | 'discountPrice'>): number {
  if (
    typeof product.discountPrice === 'number' &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
}

export function calculateDeliveryCharge(
  district: string,
  subtotal: number,
  settings: DeliverySettings = DEFAULT_DELIVERY_SETTINGS,
): number {
  if (subtotal <= 0) return 0;
  if (settings.freeDeliveryThreshold > 0 && subtotal >= settings.freeDeliveryThreshold) {
    return 0;
  }
  const normalized = district.trim().toLowerCase();
  if (normalized === 'dhaka') {
    return settings.dhakaMetroFee;
  }
  if (
    normalized === 'gazipur' ||
    normalized === 'narayanganj' ||
    normalized.includes('savar') ||
    normalized.includes('keraniganj')
  ) {
    return settings.dhakaSuburbFee;
  }
  return settings.outsideDhakaFee;
}

export interface AuthoritativeQuoteInputItem {
  productId: string;
  quantity: number;
}

export interface AuthoritativeQuoteResult {
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
}

export function computeAuthoritativeOrderTotals(
  requestedItems: AuthoritativeQuoteInputItem[],
  catalogById: Record<string, Product>,
  district: string,
  deliverySettings: DeliverySettings = DEFAULT_DELIVERY_SETTINGS,
): AuthoritativeQuoteResult {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new Error('Your cart is empty.');
  }

  const orderItems: OrderItem[] = [];
  let subtotal = 0;

  for (const req of requestedItems) {
    const qty = Math.floor(req.quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      throw new Error('Quantity must be at least 1.');
    }
    const product = catalogById[req.productId];
    if (!product) {
      throw new Error(`Product ${req.productId} is no longer available.`);
    }
    if (product.status !== 'active') {
      throw new Error(`${product.name} is currently unavailable.`);
    }
    if (product.stock < qty) {
      throw new Error(`Insufficient stock for ${product.name} (${product.stock} available).`);
    }

    const unitPrice = getEffectiveUnitPrice(product);
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;

    orderItems.push({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      unitPrice,
      quantity: qty,
      lineTotal,
      image: product.images[0] || '',
    });
  }

  const deliveryCharge = calculateDeliveryCharge(district, subtotal, deliverySettings);
  const totalAmount = subtotal + deliveryCharge;

  return {
    items: orderItems,
    subtotal,
    deliveryCharge,
    totalAmount,
  };
}

export function getInitialPaymentStatus(method: PaymentMethod): PaymentStatus {
  if (method === 'cod') return 'pending_cod';
  return 'pending_verification';
}

export function generateOrderNumber(date: Date = new Date(), randomSuffix?: number): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const suffix = randomSuffix ?? Math.floor(1000 + Math.random() * 9000);
  return `GIT-${yyyy}${mm}${dd}-${suffix}`;
}

export function validateCheckoutInput(input: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  district: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
}): string | null {
  if (input.customerName.trim().length < 2) {
    return 'Please enter the recipient full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())) {
    return 'Please enter a valid email address.';
  }
  const cleanPhone = input.customerPhone.replace(/[\s\-()]/g, '');
  if (!/^(\+?880|0)?1[3-9]\d{8}$/.test(cleanPhone) && cleanPhone.length < 8) {
    return 'Please enter a valid Bangladesh phone number (e.g. 017XXXXXXXX).';
  }
  if (!input.district.trim()) {
    return 'Please select a delivery district.';
  }
  if (input.deliveryAddress.trim().length < 6) {
    return 'Please enter a complete street and area delivery address.';
  }
  if (
    (input.paymentMethod === 'bkash' || input.paymentMethod === 'nagad') &&
    (!input.paymentReference || input.paymentReference.trim().length < 4)
  ) {
    return `Please enter your ${input.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Transaction ID (TrxID) for payment verification.`;
  }
  return null;
}

export function extractPhoneLast4(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.slice(-4).padStart(4, '0');
}

export function formatFullDeliveryAddress(deliveryAddress?: string, district?: string): string {
  const addr = (deliveryAddress || '').trim();
  const dist = (district || '').trim();
  if (!addr && !dist) return '—';
  if (!addr) return dist;
  if (!dist) return addr;
  if (addr.toLowerCase().includes(dist.toLowerCase())) {
    return addr;
  }
  return `${addr}, ${dist}`;
}

export function matchesOrderSearch(
  order: {
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    district: string;
    deliveryAddress?: string;
    paymentReference?: string;
  },
  rawQuery: string,
): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  return `${order.orderNumber} ${order.customerName} ${order.customerPhone} ${order.customerEmail || ''} ${order.district} ${order.deliveryAddress || ''} ${order.paymentReference || ''}`
    .toLowerCase()
    .includes(q);
}

export const LOCAL_PREVIEW_ORDERS_KEY = 'genius_it_preview_orders_v1';

export function chunkItems<T>(items: T[], size = 400): T[][] {
  const safeSize = Math.max(1, Math.floor(size));
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += safeSize) {
    chunks.push(items.slice(i, i + safeSize));
  }
  return chunks;
}

