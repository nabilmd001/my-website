import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  SEED_BLOGS,
  SEED_CATEGORIES,
  SEED_CMS_STATE,
  SEED_PRODUCTS,
  SEED_PROJECTS,
  SEED_SERVICES,
  SEED_TESTIMONIALS,
} from '../data/seedCatalog';
import {
  chunkItems,
  computeAuthoritativeOrderTotals,
  extractPhoneLast4,
  generateOrderNumber,
  getInitialPaymentStatus,
  LOCAL_PREVIEW_ORDERS_KEY,
} from '../lib/commerce';
import {
  type AssetFolder,
  compressImageFileToDataUrl,
  validateImageFileMeta,
} from '../lib/imageUpload';
import { auth, db, storage } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type {
  ActivityLog,
  AdminRole,
  AdminUserRecord,
  BlogPost,
  Category,
  ContactInquiry,
  DeliverySettings,
  InventoryMovement,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  Product,
  ProjectItem,
  ServiceItem,
  SiteCmsState,
  Testimonial,
  UserAddress,
  UserProfile,
} from '../types/domain';

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function sanitizeId(raw: string): string {
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || `item-${Date.now()}`;
}

export function toSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140) || `item-${Date.now()}`;
}

// ============================================================================
// STORAGE UPLOADS
// ============================================================================

export async function uploadAssetToStorage(
  folder: AssetFolder,
  file: File,
): Promise<string> {
  const { mimeType } = validateImageFileMeta(file, folder);
  const safeName = `${Date.now()}-${sanitizeId(file.name.replace(/\.[^.]+$/, ''))}`;
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';

  try {
    const storageRef = ref(storage, `${folder}/${safeName}.${ext}`);
    const uploadTask = (async () => {
      await uploadBytes(storageRef, file, { contentType: mimeType });
      return getDownloadURL(storageRef);
    })();
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Storage upload timed out')), 3500);
    });
    return await Promise.race([uploadTask, timeoutPromise]);
  } catch {
    // Cloud Storage may not be provisioned/enabled on Starter Firebase projects;
    // optimize image client-side into a compact Data URL for reliable Firestore persistence.
    return compressImageFileToDataUrl(file, folder);
  }
}

// ============================================================================
// PUBLIC CATALOG & CMS READS
// ============================================================================

export async function fetchPublicCategories(includeAll = false): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = includeAll
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('active', '==', true), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublicProducts(includeAll = false): Promise<Product[]> {
  const path = 'products';
  try {
    const q = includeAll
      ? query(collection(db, path), limit(120))
      : query(collection(db, path), where('status', '==', 'active'), limit(120));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchServices(includeAll = false): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = includeAll
      ? query(collection(db, path), limit(60))
      : query(collection(db, path), where('published', '==', true), limit(60));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchProjects(includeAll = false): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = includeAll
      ? query(collection(db, path), limit(60))
      : query(collection(db, path), where('published', '==', true), limit(60));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchBlogs(includeAll = false): Promise<BlogPost[]> {
  const path = 'blogs';
  try {
    const q = includeAll
      ? query(collection(db, path), limit(60))
      : query(collection(db, path), where('published', '==', true), limit(60));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          title: String(data.title || ''),
          slug: String(data.slug || d.id),
          category: String(data.category || ''),
          authorName: String(data.authorName || ''),
          readTime: String(data.readTime || '4 min read'),
          excerpt: String(data.excerpt || ''),
          content: String(data.content || ''),
          coverImage: data.coverImage ? String(data.coverImage) : undefined,
          published: Boolean(data.published),
          publishedAt: tsToIso(data.publishedAt || data.updatedAt),
        };
      })
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchTestimonials(includeAll = false): Promise<Testimonial[]> {
  const path = 'testimonials';
  try {
    const q = includeAll
      ? query(collection(db, path), limit(40))
      : query(collection(db, path), where('published', '==', true), limit(40));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export interface SiteCmsFetchResult extends Partial<SiteCmsState> {
  productsReset?: boolean;
}

export async function fetchSiteCmsState(): Promise<SiteCmsFetchResult> {
  const merged: SiteCmsFetchResult = {};
  try {
    const [wsSnap, hcSnap, ciSnap] = await Promise.all([
      getDocs(query(collection(db, 'websiteSettings'), limit(20))),
      getDocs(query(collection(db, 'homepageContent'), limit(20))),
      getDocs(query(collection(db, 'companyInformation'), limit(20))),
    ]);
    wsSnap.forEach((d) => {
      const data = d.data() as { key?: string; payload?: unknown };
      if (d.id === 'general' || data.key === 'general') merged.general = data.payload as SiteCmsState['general'];
      if (d.id === 'seo' || data.key === 'seo') merged.seo = data.payload as SiteCmsState['seo'];
      if (d.id === 'navigation' || data.key === 'navigation') merged.navigation = data.payload as SiteCmsState['navigation'];
      if (d.id === 'delivery' || data.key === 'delivery') merged.delivery = data.payload as SiteCmsState['delivery'];
      if (d.id === 'paymentInstructions' || data.key === 'paymentInstructions')
        merged.paymentInstructions = data.payload as SiteCmsState['paymentInstructions'];
      if (d.id === 'policies' || data.key === 'policies') merged.policies = data.payload as SiteCmsState['policies'];
      if (d.id === 'systemState' || data.key === 'systemState') {
        const sys = data.payload as { productsReset?: boolean } | undefined;
        merged.productsReset = Boolean(sys?.productsReset);
      }
    });
    hcSnap.forEach((d) => {
      const data = d.data() as { sectionKey?: string; payload?: unknown };
      const k = data.sectionKey || d.id;
      if (k === 'hero') merged.hero = data.payload as SiteCmsState['hero'];
      if (k === 'trustIndicators') merged.trustIndicators = data.payload as SiteCmsState['trustIndicators'];
      if (k === 'whyChooseUs') merged.whyChooseUs = data.payload as SiteCmsState['whyChooseUs'];
      if (k === 'founderMessage') merged.founderMessage = data.payload as SiteCmsState['founderMessage'];
      if (k === 'directorMessage') merged.directorMessage = data.payload as SiteCmsState['directorMessage'];
      if (k === 'team') merged.team = data.payload as SiteCmsState['team'];
      if (k === 'faqs') merged.faqs = data.payload as SiteCmsState['faqs'];
    });
    ciSnap.forEach((d) => {
      const data = d.data() as { sectionKey?: string; payload?: unknown };
      if ((data.sectionKey || d.id) === 'about') {
        merged.about = data.payload as SiteCmsState['about'];
      }
    });
    return merged;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'websiteSettings');
  }
}

// ============================================================================
// CUSTOMER PROFILE & ADDRESSES
// ============================================================================

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid || uid),
      displayName: String(d.displayName || ''),
      email: String(d.email || ''),
      phone: String(d.phone || ''),
      companyName: String(d.companyName || ''),
      defaultDistrict: String(d.defaultDistrict || 'Dhaka'),
      defaultAddress: String(d.defaultAddress || ''),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function upsertUserProfile(profile: UserProfile): Promise<void> {
  const path = `users/${profile.uid}`;
  try {
    const refDoc = doc(db, 'users', profile.uid);
    const existing = await getDoc(refDoc);
    if (!existing.exists()) {
      await setDoc(refDoc, {
        uid: profile.uid,
        displayName: profile.displayName.trim().slice(0, 120) || 'Customer',
        email: profile.email.trim().slice(0, 160),
        phone: profile.phone.trim().slice(0, 30),
        companyName: profile.companyName.trim().slice(0, 120),
        defaultDistrict: profile.defaultDistrict.trim().slice(0, 60) || 'Dhaka',
        defaultAddress: profile.defaultAddress.trim().slice(0, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(refDoc, {
        displayName: profile.displayName.trim().slice(0, 120) || 'Customer',
        phone: profile.phone.trim().slice(0, 30),
        companyName: profile.companyName.trim().slice(0, 120),
        defaultDistrict: profile.defaultDistrict.trim().slice(0, 60) || 'Dhaka',
        defaultAddress: profile.defaultAddress.trim().slice(0, 300),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchUserAddresses(uid: string): Promise<UserAddress[]> {
  const path = `users/${uid}/addresses`;
  try {
    const snap = await getDocs(query(collection(db, path), limit(20)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserAddress, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveUserAddress(uid: string, addr: Omit<UserAddress, 'id' | 'userId'> & { id?: string }): Promise<void> {
  const id = addr.id ? sanitizeId(addr.id) : `addr-${Date.now()}`;
  const path = `users/${uid}/addresses/${id}`;
  try {
    const refDoc = doc(db, 'users', uid, 'addresses', id);
    const existing = await getDoc(refDoc);
    const payload = {
      id,
      userId: uid,
      label: addr.label.trim().slice(0, 60),
      recipientName: addr.recipientName.trim().slice(0, 120),
      phone: addr.phone.trim().slice(0, 30),
      district: addr.district.trim().slice(0, 60),
      streetAddress: addr.streetAddress.trim().slice(0, 300),
      isDefault: Boolean(addr.isDefault),
      updatedAt: serverTimestamp(),
      ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
    };
    if (existing.exists()) {
      await updateDoc(refDoc, payload);
    } else {
      await setDoc(refDoc, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteUserAddress(uid: string, addressId: string): Promise<void> {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ============================================================================
// ORDERS, CHECKOUT TRANSACTION & TRACKING
// ============================================================================

export async function placeFirestoreOrderTransaction(params: {
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  district: string;
  deliveryAddress: string;
  notes?: string;
  items: { productId: string; quantity: number }[];
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  deliverySettings: DeliverySettings;
}): Promise<Order> {
  const orderNumber = generateOrderNumber();
  const orderId = sanitizeId(orderNumber.toLowerCase());
  const paymentId = `pay-${orderId}`;
  const path = `orders/${orderId}`;

  try {
    const createdOrder = await runTransaction(db, async (tx) => {
      const catalogMap: Record<string, Product> = {};
      const productDocs: { id: string; currentStock: number; product: Product }[] = [];

      for (const reqItem of params.items) {
        const pRef = doc(db, 'products', reqItem.productId);
        const pSnap = await tx.get(pRef);
        if (!pSnap.exists()) {
          throw new Error(`Product ${reqItem.productId} does not exist in Firestore inventory.`);
        }
        const pData = pSnap.data() as Omit<Product, 'id'>;
        const product: Product = { id: pSnap.id, ...pData };
        catalogMap[product.id] = product;
        productDocs.push({ id: pSnap.id, currentStock: Number(pData.stock), product });
      }

      const quote = computeAuthoritativeOrderTotals(
        params.items,
        catalogMap,
        params.district,
        params.deliverySettings,
      );

      const paymentStatus = getInitialPaymentStatus(params.paymentMethod);
      const orderStatus: OrderStatus = 'pending';

      const orderDocData = {
        orderNumber,
        customerId: params.customerId,
        customerName: params.customerName.trim().slice(0, 120),
        customerEmail: params.customerEmail.trim().slice(0, 160),
        customerPhone: params.customerPhone.trim().slice(0, 30),
        district: params.district.trim().slice(0, 60),
        deliveryAddress: params.deliveryAddress.trim().slice(0, 350),
        notes: (params.notes || '').trim().slice(0, 500),
        items: quote.items,
        subtotal: quote.subtotal,
        deliveryCharge: quote.deliveryCharge,
        totalAmount: quote.totalAmount,
        paymentMethod: params.paymentMethod,
        paymentStatus,
        ...(params.paymentReference ? { paymentReference: params.paymentReference.trim().slice(0, 100) } : {}),
        orderStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const trackingDocData = {
        orderNumber,
        customerId: params.customerId,
        phoneLast4: extractPhoneLast4(params.customerPhone),
        district: params.district.trim().slice(0, 60),
        paymentMethod: params.paymentMethod,
        paymentStatus,
        orderStatus,
        totalAmount: quote.totalAmount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const paymentDocData = {
        orderId,
        orderNumber,
        customerId: params.customerId,
        method: params.paymentMethod,
        amount: quote.totalAmount,
        ...(params.paymentReference ? { transactionId: params.paymentReference.trim().slice(0, 100) } : {}),
        senderNumber: params.customerPhone.trim().slice(0, 30),
        status: paymentStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Write OrderTracking, Order, Payment, Product Stock Decrements, and Inventory Logs
      tx.set(doc(db, 'orderTracking', orderNumber), trackingDocData);
      tx.set(doc(db, 'orders', orderId), orderDocData);
      tx.set(doc(db, 'payments', paymentId), paymentDocData);

      for (const reqItem of params.items) {
        const match = productDocs.find((p) => p.id === reqItem.productId)!;
        const qty = Math.floor(reqItem.quantity);
        const newStock = match.currentStock - qty;
        tx.update(doc(db, 'products', match.id), {
          stock: newStock,
          updatedAt: serverTimestamp(),
        });
        const invId = sanitizeId(`inv-${orderId}-${match.id}`);
        tx.set(doc(db, 'inventory', invId), {
          productId: match.id,
          productName: match.product.name.slice(0, 160),
          sku: match.product.sku.slice(0, 64),
          delta: -qty,
          previousStock: match.currentStock,
          newStock,
          reason: 'order_deduction',
          referenceId: orderNumber,
          actorId: params.customerId,
          createdAt: serverTimestamp(),
        });
      }

      const nowIso = new Date().toISOString();
      return {
        id: orderId,
        ...orderDocData,
        createdAt: nowIso,
        updatedAt: nowIso,
      } as Order;
    });

    return createdOrder;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchCustomerOrders(customerId: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('customerId', '==', customerId),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          ...(data as Omit<Order, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: tsToIso(data.createdAt),
          updatedAt: tsToIso(data.updatedAt),
        } as Order;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchOrderTracking(orderNumber: string): Promise<{
  orderNumber: string;
  phoneLast4: string;
  district: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
} | null> {
  const clean = sanitizeId(orderNumber.toUpperCase());
  const path = `orderTracking/${clean}`;
  try {
    const snap = await getDoc(doc(db, 'orderTracking', clean));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      orderNumber: String(d.orderNumber),
      phoneLast4: String(d.phoneLast4),
      district: String(d.district),
      paymentMethod: d.paymentMethod as PaymentMethod,
      paymentStatus: d.paymentStatus as PaymentStatus,
      orderStatus: d.orderStatus as OrderStatus,
      totalAmount: Number(d.totalAmount || 0),
      createdAt: tsToIso(d.createdAt),
      updatedAt: tsToIso(d.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function cancelCustomerOrder(order: Order): Promise<void> {
  const orderPath = `orders/${order.id}`;
  try {
    await updateDoc(doc(db, 'orders', order.id), {
      orderStatus: 'cancelled',
      updatedAt: serverTimestamp(),
    });
    const trackingId = sanitizeId((order.orderNumber || order.id).toUpperCase());
    try {
      const trackingRef = doc(db, 'orderTracking', trackingId);
      const trackingSnap = await getDoc(trackingRef);
      if (trackingSnap.exists()) {
        await updateDoc(trackingRef, {
          orderStatus: 'cancelled',
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Non-fatal: order record cancellation has already succeeded
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, orderPath);
  }
}

// ============================================================================
// CONTACT INQUIRIES
// ============================================================================

export async function submitFirestoreContactInquiry(payload: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = `inq-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const path = `contactInquiries/${id}`;
  try {
    await setDoc(doc(db, 'contactInquiries', id), {
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 160),
      phone: (payload.phone || '').trim().slice(0, 30),
      company: (payload.company || '').trim().slice(0, 120),
      subject: payload.subject.trim().slice(0, 160),
      message: payload.message.trim().slice(0, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// ============================================================================
// ADMIN RBAC & MANAGEMENT OPERATIONS
// ============================================================================

export async function fetchAdminRecord(uid: string): Promise<AdminUserRecord | null> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid || uid),
      email: String(d.email || ''),
      name: String(d.name || ''),
      role: d.role as AdminRole,
      active: Boolean(d.active),
      createdAt: tsToIso(d.createdAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function logAdminActivity(
  action: string,
  module: string,
  targetId?: string,
  details?: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const path = `adminActivityLogs/${id}`;
  try {
    await setDoc(doc(db, 'adminActivityLogs', id), {
      actorUid: user.uid,
      actorEmail: (user.email || 'admin').slice(0, 160),
      action: action.slice(0, 160),
      module: module.slice(0, 80),
      ...(targetId ? { targetId: targetId.slice(0, 128) } : {}),
      ...(details ? { details: details.slice(0, 500) } : {}),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function adminFetchAllOperationalData(): Promise<{
  orders: Order[];
  payments: PaymentRecord[];
  customers: UserProfile[];
  inventory: InventoryMovement[];
  admins: AdminUserRecord[];
  inquiries: ContactInquiry[];
  logs: ActivityLog[];
}> {
  try {
    const [oSnap, pSnap, uSnap, iSnap, aSnap, qSnap, lSnap] = await Promise.all([
      getDocs(query(collection(db, 'orders'), limit(100))),
      getDocs(query(collection(db, 'payments'), limit(100))),
      getDocs(query(collection(db, 'users'), limit(100))),
      getDocs(query(collection(db, 'inventory'), limit(100))),
      getDocs(query(collection(db, 'admins'), limit(50))),
      getDocs(query(collection(db, 'contactInquiries'), limit(100))),
      getDocs(query(collection(db, 'adminActivityLogs'), limit(100))),
    ]);

    return {
      orders: oSnap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            ...(data as Omit<Order, 'id' | 'createdAt' | 'updatedAt'>),
            id: d.id,
            createdAt: tsToIso(data.createdAt),
            updatedAt: tsToIso(data.updatedAt),
          } as Order;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      payments: pSnap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            ...(data as Omit<PaymentRecord, 'id' | 'createdAt' | 'updatedAt'>),
            id: d.id,
            createdAt: tsToIso(data.createdAt),
            updatedAt: tsToIso(data.updatedAt),
          } as PaymentRecord;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      customers: uSnap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<UserProfile, 'uid'>) })),
      inventory: iSnap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            ...(data as Omit<InventoryMovement, 'id' | 'createdAt'>),
            id: d.id,
            createdAt: tsToIso(data.createdAt),
          } as InventoryMovement;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      admins: aSnap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          uid: d.id,
          email: String(data.email || ''),
          name: String(data.name || ''),
          role: data.role as AdminRole,
          active: Boolean(data.active),
          createdAt: tsToIso(data.createdAt),
        };
      }),
      inquiries: qSnap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            ...(data as Omit<ContactInquiry, 'id' | 'createdAt'>),
            id: d.id,
            createdAt: tsToIso(data.createdAt),
          } as ContactInquiry;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      logs: lSnap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            ...(data as Omit<ActivityLog, 'id' | 'createdAt'>),
            id: d.id,
            createdAt: tsToIso(data.createdAt),
          } as ActivityLog;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_operational_collections');
  }
}

export async function adminSaveCategory(cat: Category): Promise<void> {
  const id = sanitizeId(cat.id || `cat-${toSlug(cat.name)}`);
  const path = `categories/${id}`;
  try {
    const refDoc = doc(db, 'categories', id);
    const existing = await getDoc(refDoc);
    const payload = {
      id,
      name: cat.name.trim().slice(0, 100),
      slug: toSlug(cat.slug || cat.name),
      description: cat.description.trim().slice(0, 500),
      displayOrder: Number(cat.displayOrder) || 1,
      active: Boolean(cat.active),
      updatedAt: serverTimestamp(),
      ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
    };
    if (existing.exists()) {
      await updateDoc(refDoc, payload);
    } else {
      await setDoc(refDoc, payload);
    }
    await logAdminActivity(existing.exists() ? 'Updated category' : 'Created category', 'Categories', id, cat.name);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteCategory(id: string): Promise<void> {
  const path = `categories/${id}`;
  try {
    await deleteDoc(doc(db, 'categories', id));
    await logAdminActivity('Deleted category', 'Categories', id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function adminSaveProduct(prod: Product): Promise<void> {
  const id = sanitizeId(prod.id || `prod-${toSlug(prod.name)}`);
  const path = `products/${id}`;
  try {
    const refDoc = doc(db, 'products', id);
    const existing = await getDoc(refDoc);
    const payload = {
      id,
      name: prod.name.trim().slice(0, 160),
      slug: toSlug(prod.slug || prod.name),
      sku: prod.sku.trim().slice(0, 64),
      categoryId: sanitizeId(prod.categoryId),
      categoryName: prod.categoryName.trim().slice(0, 100),
      brand: prod.brand.trim().slice(0, 80),
      shortDescription: prod.shortDescription.trim().slice(0, 400),
      description: prod.description.trim().slice(0, 4000),
      price: Math.max(0, Number(prod.price) || 0),
      discountPrice:
        prod.discountPrice !== null && prod.discountPrice !== undefined && Number(prod.discountPrice) > 0
          ? Math.min(Number(prod.price), Number(prod.discountPrice))
          : null,
      stock: Math.max(0, Math.floor(Number(prod.stock) || 0)),
      status: prod.status,
      featured: Boolean(prod.featured),
      warranty: prod.warranty.trim().slice(0, 120),
      images: prod.images.filter(Boolean).slice(0, 8),
      specs: prod.specs.slice(0, 20),
      updatedAt: serverTimestamp(),
      ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
    };
    if (existing.exists()) {
      await updateDoc(refDoc, payload);
    } else {
      await setDoc(refDoc, payload);
    }
    await setDoc(doc(db, 'websiteSettings', 'systemState'), {
      key: 'systemState',
      payload: { productsReset: false },
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(existing.exists() ? 'Updated product' : 'Created product', 'Products', id, prod.name);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteProduct(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
    await logAdminActivity('Deleted product', 'Products', id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

async function deleteCollectionDocuments(collectionPath: string): Promise<number> {
  let deleted = 0;
  try {
    while (true) {
      const snap = await getDocs(query(collection(db, collectionPath), limit(400)));
      if (snap.empty) break;
      const chunks = chunkItems(snap.docs, 400);
      for (const group of chunks) {
        const batch = writeBatch(db);
        for (const d of group) {
          batch.delete(d.ref);
          deleted += 1;
        }
        await batch.commit();
      }
      if (snap.size < 400) break;
    }
    return deleted;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, collectionPath);
  }
}

export async function adminResetAllProducts(): Promise<{ deletedProducts: number; deletedInventoryLogs: number }> {
  try {
    const [deletedProducts, deletedInventoryLogs] = await Promise.all([
      deleteCollectionDocuments('products'),
      deleteCollectionDocuments('inventory'),
    ]);

    await setDoc(doc(db, 'websiteSettings', 'systemState'), {
      key: 'systemState',
      payload: {
        productsReset: true,
        resetAt: new Date().toISOString(),
      },
      updatedAt: serverTimestamp(),
    });

    try {
      await logAdminActivity(
        'Reset all products & stock ledger',
        'Products',
        'all-products',
        `Deleted ${deletedProducts} products and ${deletedInventoryLogs} inventory logs.`,
      );
    } catch (logErr) {
      console.warn('Non-fatal reset product activity log skipped:', logErr);
    }

    return { deletedProducts, deletedInventoryLogs };
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('{')) throw err;
    handleFirestoreError(err, OperationType.DELETE, 'products');
  }
}

export async function adminResetAccountsAndRevenue(): Promise<{
  deletedOrders: number;
  deletedPayments: number;
  deletedCustomers: number;
  deletedInquiries: number;
}> {
  try {
    // Delete saved address subcollections for every customer profile before removing user documents
    const usersSnap = await getDocs(query(collection(db, 'users'), limit(400)));
    for (const userDoc of usersSnap.docs) {
      await deleteCollectionDocuments(`users/${userDoc.id}/addresses`);
    }

    const [deletedOrders, , deletedPayments, deletedCustomers, deletedInquiries] = await Promise.all([
      deleteCollectionDocuments('orders'),
      deleteCollectionDocuments('orderTracking'),
      deleteCollectionDocuments('payments'),
      deleteCollectionDocuments('users'),
      deleteCollectionDocuments('contactInquiries'),
      deleteCollectionDocuments('inventory'),
    ]);

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(LOCAL_PREVIEW_ORDERS_KEY);
      } catch {
        // Ignore storage errors
      }
    }

    try {
      await logAdminActivity(
        'Reset all accounts, revenue, orders & inquiries',
        'Accounts & Revenue',
        'all-accounts-revenue',
        `Deleted ${deletedOrders} orders, ${deletedPayments} payments, ${deletedCustomers} accounts, ${deletedInquiries} inquiries.`,
      );
    } catch (logErr) {
      console.warn('Non-fatal reset accounts activity log skipped:', logErr);
    }

    return { deletedOrders, deletedPayments, deletedCustomers, deletedInquiries };
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('{')) throw err;
    handleFirestoreError(err, OperationType.DELETE, 'orders');
  }
}

export async function adminAdjustInventoryStock(
  product: Product,
  newStock: number,
  reason: 'admin_adjustment' | 'restock',
): Promise<void> {
  const actorId = auth.currentUser?.uid;
  if (!actorId) throw new Error('Authentication required.');
  const safeStock = Math.max(0, Math.floor(newStock));
  const delta = safeStock - product.stock;
  const invId = `inv-${Date.now()}-${sanitizeId(product.id)}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'products', product.id), {
      stock: safeStock,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'inventory', invId), {
      productId: product.id,
      productName: product.name.slice(0, 160),
      sku: product.sku.slice(0, 64),
      delta,
      previousStock: product.stock,
      newStock: safeStock,
      reason,
      actorId,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    await logAdminActivity(`Stock adjusted (${product.stock} → ${safeStock})`, 'Inventory', product.id, product.sku);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `products/${product.id}`);
  }
}

export async function adminUpdateOrderStatus(order: Order, nextStatus: OrderStatus): Promise<void> {
  const orderPath = `orders/${order.id}`;
  try {
    await updateDoc(doc(db, 'orders', order.id), {
      orderStatus: nextStatus,
      updatedAt: serverTimestamp(),
    });

    const trackingId = sanitizeId((order.orderNumber || order.id).toUpperCase());
    try {
      const trackingRef = doc(db, 'orderTracking', trackingId);
      const trackingSnap = await getDoc(trackingRef);
      if (trackingSnap.exists()) {
        await updateDoc(trackingRef, {
          orderStatus: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(trackingRef, {
          orderNumber: trackingId,
          customerId: sanitizeId(order.customerId || auth.currentUser?.uid || 'customer'),
          phoneLast4: extractPhoneLast4(order.customerPhone || '0000'),
          district: (order.district || 'Dhaka').trim().slice(0, 60) || 'Dhaka',
          paymentMethod: order.paymentMethod || 'cod',
          paymentStatus: order.paymentStatus || 'pending_cod',
          orderStatus: nextStatus,
          totalAmount: Math.max(0, Number(order.totalAmount) || 0),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (syncErr) {
      console.warn('Non-fatal orderTracking sync skipped:', syncErr);
    }

    try {
      await logAdminActivity(`Order status changed to ${nextStatus}`, 'Orders', order.orderNumber || order.id);
    } catch (logErr) {
      console.warn('Non-fatal activity log skipped:', logErr);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, orderPath);
  }
}

export async function adminVerifyPayment(
  payment: PaymentRecord,
  newStatus: 'verified' | 'rejected',
  note: string,
): Promise<void> {
  const actorUid = auth.currentUser?.uid || 'admin';
  const paymentPath = `payments/${payment.id}`;
  try {
    await updateDoc(doc(db, 'payments', payment.id), {
      status: newStatus,
      verifiedBy: actorUid,
      verificationNote: note.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });

    if (payment.orderId) {
      try {
        const orderRef = doc(db, 'orders', payment.orderId);
        const orderSnap = await getDoc(orderRef);
        if (orderSnap.exists()) {
          await updateDoc(orderRef, {
            paymentStatus: newStatus,
            ...(newStatus === 'verified' ? { orderStatus: 'confirmed' } : {}),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (orderErr) {
        console.warn('Non-fatal order payment status sync skipped:', orderErr);
      }
    }

    const trackingId = sanitizeId((payment.orderNumber || payment.orderId || payment.id).toUpperCase());
    try {
      const trackingRef = doc(db, 'orderTracking', trackingId);
      const trackingSnap = await getDoc(trackingRef);
      if (trackingSnap.exists()) {
        await updateDoc(trackingRef, {
          paymentStatus: newStatus,
          ...(newStatus === 'verified' ? { orderStatus: 'confirmed' } : {}),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (syncErr) {
      console.warn('Non-fatal orderTracking payment sync skipped:', syncErr);
    }

    try {
      await logAdminActivity(`Payment ${newStatus}`, 'Payments', payment.orderNumber || payment.id, note);
    } catch (logErr) {
      console.warn('Non-fatal activity log skipped:', logErr);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, paymentPath);
  }
}

export async function adminSaveService(item: ServiceItem): Promise<void> {
  const id = sanitizeId(item.id || `srv-${toSlug(item.title)}`);
  try {
    await setDoc(doc(db, 'services', id), {
      title: item.title.trim().slice(0, 160),
      slug: toSlug(item.slug || item.title),
      summary: item.summary.trim().slice(0, 500),
      description: item.description.trim().slice(0, 3000),
      deliverables: item.deliverables.slice(0, 12),
      category: item.category,
      displayOrder: Number(item.displayOrder) || 1,
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('Saved service/solution', 'Services', id, item.title);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `services/${id}`);
  }
}

export async function adminDeleteService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
    await logAdminActivity('Deleted service', 'Services', id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
  }
}

export async function adminSaveProject(item: ProjectItem): Promise<void> {
  const id = sanitizeId(item.id || `proj-${toSlug(item.title)}`);
  try {
    await setDoc(doc(db, 'projects', id), {
      title: item.title.trim().slice(0, 160),
      clientName: item.clientName.trim().slice(0, 140),
      sector: item.sector.trim().slice(0, 80),
      location: item.location.trim().slice(0, 100),
      summary: item.summary.trim().slice(0, 600),
      outcomeMetric: item.outcomeMetric.trim().slice(0, 160),
      ...(item.imageUrl ? { imageUrl: item.imageUrl.slice(0, 500) } : {}),
      featured: Boolean(item.featured),
      published: Boolean(item.published),
      completedYear: item.completedYear.trim().slice(0, 10),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('Saved project', 'Projects', id, item.title);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `projects/${id}`);
  }
}

export async function adminDeleteProject(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', id));
    await logAdminActivity('Deleted project', 'Projects', id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
  }
}

export async function adminSaveBlog(post: BlogPost): Promise<void> {
  const id = sanitizeId(post.id || `blog-${toSlug(post.title)}`);
  try {
    await setDoc(doc(db, 'blogs', id), {
      title: post.title.trim().slice(0, 200),
      slug: toSlug(post.slug || post.title),
      category: post.category.trim().slice(0, 80),
      authorName: post.authorName.trim().slice(0, 100),
      readTime: post.readTime.trim().slice(0, 30),
      excerpt: post.excerpt.trim().slice(0, 500),
      content: post.content.trim().slice(0, 12000),
      ...(post.coverImage ? { coverImage: post.coverImage.slice(0, 500) } : {}),
      published: Boolean(post.published),
      publishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('Saved blog article', 'Blog', id, post.title);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `blogs/${id}`);
  }
}

export async function adminDeleteBlog(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', id));
    await logAdminActivity('Deleted blog article', 'Blog', id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `blogs/${id}`);
  }
}

export async function adminSaveTestimonial(item: Testimonial): Promise<void> {
  const id = sanitizeId(item.id || `test-${toSlug(item.clientName)}`);
  try {
    await setDoc(doc(db, 'testimonials', id), {
      clientName: item.clientName.trim().slice(0, 120),
      role: item.role.trim().slice(0, 120),
      organization: item.organization.trim().slice(0, 140),
      quote: item.quote.trim().slice(0, 800),
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('Saved testimonial', 'Testimonials', id, item.clientName);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `testimonials/${id}`);
  }
}

export async function adminDeleteTestimonial(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
    await logAdminActivity('Deleted testimonial', 'Testimonials', id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `testimonials/${id}`);
  }
}

export async function adminSaveCmsSection(
  collectionName: 'websiteSettings' | 'homepageContent' | 'companyInformation',
  docId: string,
  payload: unknown,
): Promise<void> {
  const keyField = collectionName === 'websiteSettings' ? 'key' : 'sectionKey';
  try {
    await setDoc(doc(db, collectionName, docId), {
      [keyField]: docId,
      payload,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(`Updated ${docId}`, collectionName, docId);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${collectionName}/${docId}`);
  }
}

export async function adminSaveAdminUser(record: AdminUserRecord): Promise<void> {
  const uid = sanitizeId(record.uid);
  const path = `admins/${uid}`;
  try {
    const existing = await getDoc(doc(db, 'admins', uid));
    const payload = {
      uid,
      email: record.email.trim().slice(0, 160),
      name: record.name.trim().slice(0, 120),
      role: record.role,
      active: Boolean(record.active),
      updatedAt: serverTimestamp(),
      ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
    };
    if (existing.exists()) {
      await updateDoc(doc(db, 'admins', uid), payload);
    } else {
      await setDoc(doc(db, 'admins', uid), payload);
    }
    await logAdminActivity('Updated admin user role', 'Admin Users', uid, `${record.email} (${record.role})`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteAdminUser(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
    await logAdminActivity('Removed admin user', 'Admin Users', uid);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
  }
}

export async function adminUpdateInquiryStatus(id: string, status: ContactInquiry['status']): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactInquiries', id), { status });
    await logAdminActivity(`Inquiry marked ${status}`, 'Contact Inquiries', id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `contactInquiries/${id}`);
  }
}

// Explicit Admin-Triggered Catalog & CMS Initialization (never auto-run on mount)
export async function seedInitialFirestoreData(): Promise<void> {
  try {
    // Batch 1: Categories + CMS Settings
    const batch1 = writeBatch(db);
    for (const cat of SEED_CATEGORIES) {
      batch1.set(doc(db, 'categories', cat.id), {
        ...cat,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch1.set(doc(db, 'websiteSettings', 'general'), { key: 'general', payload: SEED_CMS_STATE.general, updatedAt: serverTimestamp() });
    batch1.set(doc(db, 'websiteSettings', 'seo'), { key: 'seo', payload: SEED_CMS_STATE.seo, updatedAt: serverTimestamp() });
    batch1.set(doc(db, 'websiteSettings', 'navigation'), { key: 'navigation', payload: SEED_CMS_STATE.navigation, updatedAt: serverTimestamp() });
    batch1.set(doc(db, 'websiteSettings', 'delivery'), { key: 'delivery', payload: SEED_CMS_STATE.delivery, updatedAt: serverTimestamp() });
    batch1.set(doc(db, 'websiteSettings', 'paymentInstructions'), {
      key: 'paymentInstructions',
      payload: SEED_CMS_STATE.paymentInstructions,
      updatedAt: serverTimestamp(),
    });
    batch1.set(doc(db, 'websiteSettings', 'policies'), { key: 'policies', payload: SEED_CMS_STATE.policies, updatedAt: serverTimestamp() });
    batch1.set(doc(db, 'websiteSettings', 'systemState'), {
      key: 'systemState',
      payload: { productsReset: false },
      updatedAt: serverTimestamp(),
    });
    batch1.set(doc(db, 'homepageContent', 'hero'), { sectionKey: 'hero', payload: SEED_CMS_STATE.hero, updatedAt: serverTimestamp() });
    batch1.set(doc(db, 'homepageContent', 'trustIndicators'), {
      sectionKey: 'trustIndicators',
      payload: SEED_CMS_STATE.trustIndicators,
      updatedAt: serverTimestamp(),
    });
    batch1.set(doc(db, 'homepageContent', 'whyChooseUs'), {
      sectionKey: 'whyChooseUs',
      payload: SEED_CMS_STATE.whyChooseUs,
      updatedAt: serverTimestamp(),
    });
    batch1.set(doc(db, 'homepageContent', 'founderMessage'), {
      sectionKey: 'founderMessage',
      payload: SEED_CMS_STATE.founderMessage,
      updatedAt: serverTimestamp(),
    });
    batch1.set(doc(db, 'homepageContent', 'directorMessage'), {
      sectionKey: 'directorMessage',
      payload: SEED_CMS_STATE.directorMessage,
      updatedAt: serverTimestamp(),
    });
    batch1.set(doc(db, 'homepageContent', 'team'), { sectionKey: 'team', payload: SEED_CMS_STATE.team, updatedAt: serverTimestamp() });
    batch1.set(doc(db, 'homepageContent', 'faqs'), { sectionKey: 'faqs', payload: SEED_CMS_STATE.faqs, updatedAt: serverTimestamp() });
    batch1.set(doc(db, 'companyInformation', 'about'), {
      sectionKey: 'about',
      payload: SEED_CMS_STATE.about,
      updatedAt: serverTimestamp(),
    });
    await batch1.commit();

    // Batch 2: Products (requires categories to exist per Firestore security rules) + Services, Projects, Blogs, Testimonials
    const batch2 = writeBatch(db);
    for (const prod of SEED_PRODUCTS) {
      batch2.set(doc(db, 'products', prod.id), {
        ...prod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const srv of SEED_SERVICES) {
      batch2.set(doc(db, 'services', srv.id), {
        title: srv.title,
        slug: srv.slug,
        summary: srv.summary,
        description: srv.description,
        deliverables: srv.deliverables,
        category: srv.category,
        displayOrder: srv.displayOrder,
        published: srv.published,
        updatedAt: serverTimestamp(),
      });
    }
    for (const proj of SEED_PROJECTS) {
      batch2.set(doc(db, 'projects', proj.id), {
        title: proj.title,
        clientName: proj.clientName,
        sector: proj.sector,
        location: proj.location,
        summary: proj.summary,
        outcomeMetric: proj.outcomeMetric,
        featured: proj.featured,
        published: proj.published,
        completedYear: proj.completedYear,
        updatedAt: serverTimestamp(),
      });
    }
    for (const blog of SEED_BLOGS) {
      batch2.set(doc(db, 'blogs', blog.id), {
        title: blog.title,
        slug: blog.slug,
        category: blog.category,
        authorName: blog.authorName,
        readTime: blog.readTime,
        excerpt: blog.excerpt,
        content: blog.content,
        ...(blog.coverImage ? { coverImage: blog.coverImage } : {}),
        published: blog.published,
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const t of SEED_TESTIMONIALS) {
      batch2.set(doc(db, 'testimonials', t.id), {
        clientName: t.clientName,
        role: t.role,
        organization: t.organization,
        quote: t.quote,
        published: t.published,
        updatedAt: serverTimestamp(),
      });
    }
    await batch2.commit();
    await logAdminActivity('Seeded initial catalog & CMS content', 'System', 'seed');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seed_initial_data');
  }
}
