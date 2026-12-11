import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDeliveryCharge,
  chunkItems,
  computeAuthoritativeOrderTotals,
  extractPhoneLast4,
  formatBDT,
  formatFullDeliveryAddress,
  generateOrderNumber,
  getEffectiveUnitPrice,
  getInitialPaymentStatus,
  LOCAL_PREVIEW_ORDERS_KEY,
  matchesOrderSearch,
  validateCheckoutInput,
} from './commerce';
import type { Product } from '../types/domain';

const sampleProducts: Record<string, Product> = {
  'prod-router-1': {
    id: 'prod-router-1',
    name: 'MikroTik RB5009UG+S+IN',
    slug: 'mikrotik-rb5009ug',
    sku: 'GIT-RTR-5009',
    categoryId: 'cat-routers',
    categoryName: 'Routers',
    brand: 'MikroTik',
    shortDescription: 'Enterprise Gigabit Router',
    description: 'Heavy-duty router',
    price: 28500,
    discountPrice: 26500,
    stock: 10,
    status: 'active',
    featured: true,
    warranty: '1 Year',
    images: [],
    specs: [],
  },
  'prod-switch-1': {
    id: 'prod-switch-1',
    name: 'Cisco Catalyst 1000 24P',
    slug: 'cisco-c1000-24p',
    sku: 'GIT-SWT-1024',
    categoryId: 'cat-switches',
    categoryName: 'Switches',
    brand: 'Cisco',
    shortDescription: 'Managed Switch',
    description: '24-port gigabit managed switch',
    price: 12000,
    discountPrice: null,
    stock: 4,
    status: 'active',
    featured: true,
    warranty: '3 Years',
    images: [],
    specs: [],
  },
};

test('formatBDT formats Bangladesh Taka amounts cleanly', () => {
  assert.equal(formatBDT(26500), '৳26,500');
  assert.equal(formatBDT(0), '৳0');
});

test('getEffectiveUnitPrice honors discountPrice only when lower than regular price', () => {
  assert.equal(getEffectiveUnitPrice({ price: 28500, discountPrice: 26500 }), 26500);
  assert.equal(getEffectiveUnitPrice({ price: 12000, discountPrice: null }), 12000);
  assert.equal(getEffectiveUnitPrice({ price: 12000, discountPrice: 15000 }), 12000);
});

test('calculateDeliveryCharge applies Dhaka, Suburb, Nationwide, and Free Threshold rules', () => {
  assert.equal(calculateDeliveryCharge('Dhaka', 5000), 80);
  assert.equal(calculateDeliveryCharge('Gazipur', 5000), 120);
  assert.equal(calculateDeliveryCharge('Chattogram', 5000), 150);
  assert.equal(calculateDeliveryCharge('Chattogram', 25000), 0);
});

test('computeAuthoritativeOrderTotals derives authoritative totals from catalog and rejects excess stock', () => {
  const quote = computeAuthoritativeOrderTotals(
    [{ productId: 'prod-switch-1', quantity: 2 }],
    sampleProducts,
    'Dhaka',
  );
  assert.equal(quote.subtotal, 24000);
  assert.equal(quote.deliveryCharge, 80);
  assert.equal(quote.totalAmount, 24080);

  assert.throws(
    () =>
      computeAuthoritativeOrderTotals(
        [{ productId: 'prod-switch-1', quantity: 5 }],
        sampleProducts,
        'Dhaka',
      ),
    /Insufficient stock/,
  );
});

test('getInitialPaymentStatus never marks manual bKash or Nagad as verified', () => {
  assert.equal(getInitialPaymentStatus('cod'), 'pending_cod');
  assert.equal(getInitialPaymentStatus('bkash'), 'pending_verification');
  assert.equal(getInitialPaymentStatus('nagad'), 'pending_verification');
});

test('validateCheckoutInput requires TrxID for bKash and Nagad payments', () => {
  const missingTrx = validateCheckoutInput({
    customerName: 'Tariq Ahmed',
    customerEmail: 'tariq@company.com',
    customerPhone: '01711223344',
    district: 'Dhaka',
    deliveryAddress: 'House 14, Road 6, Banani',
    paymentMethod: 'bkash',
    paymentReference: '',
  });
  assert.ok(missingTrx && missingTrx.includes('Transaction ID'));

  const validCod = validateCheckoutInput({
    customerName: 'Tariq Ahmed',
    customerEmail: 'tariq@company.com',
    customerPhone: '01711223344',
    district: 'Dhaka',
    deliveryAddress: 'House 14, Road 6, Banani',
    paymentMethod: 'cod',
  });
  assert.equal(validCod, null);
});

test('generateOrderNumber and extractPhoneLast4 produce deterministic formats', () => {
  const d = new Date('2026-12-10T10:00:00Z');
  assert.equal(generateOrderNumber(d, 4821), 'GIT-20261210-4821');
  assert.equal(extractPhoneLast4('+880 1711-223344'), '3344');
});

test('formatFullDeliveryAddress combines full street address and district without duplication', () => {
  assert.equal(
    formatFullDeliveryAddress('House 42, Road 11, Banani', 'Dhaka'),
    'House 42, Road 11, Banani, Dhaka',
  );
  assert.equal(
    formatFullDeliveryAddress('House 42, Road 11, Banani, Dhaka 1213', 'Dhaka'),
    'House 42, Road 11, Banani, Dhaka 1213',
  );
  assert.equal(formatFullDeliveryAddress('', 'Chattogram'), 'Chattogram');
  assert.equal(formatFullDeliveryAddress('', ''), '—');
});

test('matchesOrderSearch matches delivery address, email, phone, and TrxID', () => {
  const sampleOrder = {
    orderNumber: 'GIT-20261211-1024',
    customerName: 'Nabil Hussain',
    customerPhone: '01711004820',
    customerEmail: 'nabil@company.com',
    district: 'Dhaka',
    deliveryAddress: 'House 42, Road 11, Banani',
    paymentReference: 'TXN998877',
  };
  assert.equal(matchesOrderSearch(sampleOrder, 'Banani'), true);
  assert.equal(matchesOrderSearch(sampleOrder, 'nabil@company.com'), true);
  assert.equal(matchesOrderSearch(sampleOrder, 'TXN998877'), true);
  assert.equal(matchesOrderSearch(sampleOrder, 'Sylhet'), false);
});

test('chunkItems splits items cleanly for Firestore batch commits', () => {
  const chunks = chunkItems(['a', 'b', 'c', 'd', 'e'], 2);
  assert.deepEqual(chunks, [['a', 'b'], ['c', 'd'], ['e']]);
  assert.deepEqual(chunkItems([], 400), []);
  assert.equal(typeof LOCAL_PREVIEW_ORDERS_KEY, 'string');
});

