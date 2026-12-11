import * as functions from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';

admin.initializeApp();

const db = admin.firestore();

function calculateDelivery(district: string, subtotal: number, settings: Record<string, number>): number {
  if (subtotal <= 0) return 0;
  if (settings.freeDeliveryThreshold > 0 && subtotal >= settings.freeDeliveryThreshold) return 0;
  const norm = district.trim().toLowerCase();
  if (norm === 'dhaka') return settings.dhakaMetroFee ?? 80;
  if (['gazipur', 'narayanganj', 'savar', 'keraniganj'].some((k) => norm.includes(k))) {
    return settings.dhakaSuburbFee ?? 120;
  }
  return settings.outsideDhakaFee ?? 150;
}

/**
 * Trusted server-side order creation with Firestore transaction.
 * Never trusts client-submitted prices, totals, or stock availability.
 */
export const createVerifiedOrder = functions.onCall(async (request) => {
  if (!request.auth || !request.auth.token.email_verified) {
    throw new functions.HttpsError('unauthenticated', 'Verified authentication is required.');
  }

  const { items, customerName, customerPhone, customerEmail, district, deliveryAddress, notes, paymentMethod, paymentReference } =
    request.data as {
      items: { productId: string; quantity: number }[];
      customerName: string;
      customerPhone: string;
      customerEmail: string;
      district: string;
      deliveryAddress: string;
      notes?: string;
      paymentMethod: 'cod' | 'bkash' | 'nagad';
      paymentReference?: string;
    };

  if (!Array.isArray(items) || items.length === 0) {
    throw new functions.HttpsError('invalid-argument', 'Cart items are required.');
  }

  if ((paymentMethod === 'bkash' || paymentMethod === 'nagad') && (!paymentReference || paymentReference.trim().length < 4)) {
    throw new functions.HttpsError('invalid-argument', 'Transaction reference (TrxID) is required.');
  }

  const orderNumber = `GIT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
  const orderId = orderNumber.toLowerCase();

  await db.runTransaction(async (tx) => {
    const deliveryDoc = await tx.get(db.doc('websiteSettings/delivery'));
    const deliverySettings = (deliveryDoc.data()?.payload || {}) as Record<string, number>;

    let subtotal = 0;
    const verifiedItems: Record<string, unknown>[] = [];
    const stockUpdates: { ref: admin.firestore.DocumentReference; prev: number; next: number; sku: string; name: string; qty: number }[] = [];

    for (const reqItem of items) {
      const qty = Math.floor(Number(reqItem.quantity));
      if (!Number.isFinite(qty) || qty < 1) {
        throw new functions.HttpsError('invalid-argument', 'Invalid item quantity.');
      }
      const pRef = db.doc(`products/${reqItem.productId}`);
      const pSnap = await tx.get(pRef);
      if (!pSnap.exists) {
        throw new functions.HttpsError('not-found', `Product ${reqItem.productId} not found.`);
      }
      const pData = pSnap.data()!;
      if (pData.status !== 'active' || Number(pData.stock) < qty) {
        throw new functions.HttpsError('failed-precondition', `Insufficient stock for ${pData.name}.`);
      }

      const unitPrice =
        typeof pData.discountPrice === 'number' && pData.discountPrice > 0 && pData.discountPrice < pData.price
          ? pData.discountPrice
          : Number(pData.price);
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      verifiedItems.push({
        productId: pSnap.id,
        name: pData.name,
        sku: pData.sku,
        unitPrice,
        quantity: qty,
        lineTotal,
        image: Array.isArray(pData.images) ? pData.images[0] || '' : '',
      });

      stockUpdates.push({
        ref: pRef,
        prev: Number(pData.stock),
        next: Number(pData.stock) - qty,
        sku: String(pData.sku),
        name: String(pData.name),
        qty,
      });
    }

    const deliveryCharge = calculateDelivery(district, subtotal, deliverySettings);
    const totalAmount = subtotal + deliveryCharge;
    const paymentStatus = paymentMethod === 'cod' ? 'pending_cod' : 'pending_verification';
    const now = admin.firestore.FieldValue.serverTimestamp();

    tx.set(db.doc(`orderTracking/${orderNumber}`), {
      orderNumber,
      customerId: request.auth!.uid,
      phoneLast4: customerPhone.replace(/\D/g, '').slice(-4).padStart(4, '0'),
      district,
      paymentMethod,
      paymentStatus,
      orderStatus: 'pending',
      totalAmount,
      createdAt: now,
      updatedAt: now,
    });

    tx.set(db.doc(`orders/${orderId}`), {
      orderNumber,
      customerId: request.auth!.uid,
      customerName,
      customerEmail,
      customerPhone,
      district,
      deliveryAddress,
      notes: notes || '',
      items: verifiedItems,
      subtotal,
      deliveryCharge,
      totalAmount,
      paymentMethod,
      paymentStatus,
      ...(paymentReference ? { paymentReference: paymentReference.trim() } : {}),
      orderStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    tx.set(db.doc(`payments/pay-${orderId}`), {
      orderId,
      orderNumber,
      customerId: request.auth!.uid,
      method: paymentMethod,
      amount: totalAmount,
      ...(paymentReference ? { transactionId: paymentReference.trim() } : {}),
      senderNumber: customerPhone,
      status: paymentStatus,
      createdAt: now,
      updatedAt: now,
    });

    for (const upd of stockUpdates) {
      tx.update(upd.ref, { stock: upd.next, updatedAt: now });
      tx.set(db.doc(`inventory/inv-${orderId}-${upd.ref.id}`), {
        productId: upd.ref.id,
        productName: upd.name,
        sku: upd.sku,
        delta: -upd.qty,
        previousStock: upd.prev,
        newStock: upd.next,
        reason: 'order_deduction',
        referenceId: orderNumber,
        actorId: request.auth!.uid,
        createdAt: now,
      });
    }
  });

  return { orderNumber, orderId };
});
