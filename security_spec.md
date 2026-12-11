# GENIUS IT SOLUTIONS — Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. **Identity & Privilege Isolation**: No user may self-assign or escalate a role (`super_admin`, `admin`, `product_manager`, `order_manager`, `content_manager`) in `/users/{userId}` or `/admins/{userId}`. Only the bootstrapped Super Admin (`hossinnabil607@gmail.com` with `email_verified == true`) or an active `super_admin` in `/admins/{uid}` may create, modify, or revoke `/admins/{uid}` documents.
2. **PII Isolation**: `/users/{userId}` and `/users/{userId}/addresses/{addressId}` contain PII (`email`, `phone`, `streetAddress`) and are strictly readable only by `request.auth.uid == userId` or active admins. No blanket `isSignedIn()` reads or public listing are permitted.
3. **Order Ownership & Non-PII Tracking**: `/orders/{orderId}` and `/payments/{paymentId}` are readable only by their `customerId == request.auth.uid` or authorized staff (`super_admin`, `admin`, `order_manager`). Public order tracking uses `/orderTracking/{orderNumber}` (`allow list: if false; allow get: if isValidId(orderNumber);`) containing zero PII (only `orderNumber`, `phoneLast4`, `district`, `paymentMethod`, `paymentStatus`, `orderStatus`, `totalAmount`).
4. **Payment Integrity**: A customer creating an order or payment MUST NOT set `paymentStatus: 'verified'` or `orderStatus: 'delivered'`. Manual `bkash`/`nagad` payments must enter as `'pending_verification'` and `cod` as `'pending_cod'`, and can only move to `'verified'`/`'rejected'` by an authorized admin/order_manager.
5. **Inventory & Pricing Protection**: Non-admin users cannot modify product prices, names, SKUs, or increase stock. Customer checkout transactions can only decrement `stock` by a positive integer (`newStock >= 0 && newStock < existing.stock`) updating strictly `['stock', 'updatedAt']`, and must record an immutable `/inventory/{logId}` entry.
6. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on mutations; `customerId` and `orderNumber` are immutable once created.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)

1. **Self-Admin Escalation**: Unprivileged user writes `/admins/{uid}` with `{ role: "super_admin", active: true }`.
2. **Profile Role Injection (Shadow Update)**: User updates `/users/{uid}` adding `{ isAdmin: true, role: "admin" }`.
3. **Cross-User PII Read**: Authenticated User A attempts `get(/users/userB)` or `list(/users)`.
4. **Cross-User Order Scraping**: Authenticated User A attempts `list(/orders)` without `where('customerId', '==', uid)` or attempts `get(/orders/orderOfUserB)`.
5. **Fake bKash Payment Verification**: Customer creates `/orders/{id}` with `paymentMethod: "bkash", paymentStatus: "verified"`.
6. **Direct Payment Status Escalation**: Customer updates `/payments/{id}` changing `status` from `"pending_verification"` to `"verified"`.
7. **Product Price Tampering**: Customer updates `/products/{id}` setting `price: 1` or `discountPrice: 0`.
8. **Stock Inflation Attack**: Customer updates `/products/{id}` setting `stock: 99999` (greater than `existing.stock`).
9. **ID Poisoning**: Attacker writes `/categories/bad$id..with/spaces` or a 1,500-character document ID.
10. **Unverified Email Spoofing**: Attacker authenticates with `email: "hossinnabil607@gmail.com"` where `email_verified: false` and attempts admin write.
11. **Terminal Order Tampering**: Customer updates `/orders/{id}` after `orderStatus == "delivered"` or attempts to jump `orderStatus` to `"confirmed"`.
12. **Audit Log Forgery / Deletion**: Non-admin writes or deletes `/adminActivityLogs/{id}`, or admin attempts to delete an audit log (`allow delete: if false` on audit logs).
