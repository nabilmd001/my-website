import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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
  computeAuthoritativeOrderTotals,
  extractPhoneLast4,
  generateOrderNumber,
  getInitialPaymentStatus,
  LOCAL_PREVIEW_ORDERS_KEY,
} from '../lib/commerce';
import { normalizeHeroCms } from '../lib/heroSlider';
import {
  fetchBlogs,
  fetchOrderTracking,
  fetchProjects,
  fetchPublicCategories,
  fetchPublicProducts,
  fetchServices,
  fetchSiteCmsState,
  fetchTestimonials,
  placeFirestoreOrderTransaction,
  type SiteCmsFetchResult,
} from '../services/firestoreService';
import type {
  BlogPost,
  Category,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProjectItem,
  ServiceItem,
  SiteCmsState,
  Testimonial,
} from '../types/domain';
import { useAuth } from './AuthContext';

interface StoreContextValue {
  categories: Category[];
  products: Product[];
  services: ServiceItem[];
  projects: ProjectItem[];
  blogs: BlogPost[];
  testimonials: Testimonial[];
  cms: SiteCmsState;
  loading: boolean;
  firestoreSeeded: boolean;
  refreshStore: () => Promise<void>;
  placeOrder: (params: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    district: string;
    deliveryAddress: string;
    notes?: string;
    items: { productId: string; quantity: number }[];
    paymentMethod: PaymentMethod;
    paymentReference?: string;
  }) => Promise<Order>;
  lookupOrderStatus: (orderNumber: string, phoneLast4: string) => Promise<{
    orderNumber: string;
    district: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    orderStatus: OrderStatus;
    totalAmount: number;
    createdAt: string;
    updatedAt: string;
  } | null>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [services, setServices] = useState<ServiceItem[]>(SEED_SERVICES);
  const [projects, setProjects] = useState<ProjectItem[]>(SEED_PROJECTS);
  const [blogs, setBlogs] = useState<BlogPost[]>(SEED_BLOGS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(SEED_TESTIMONIALS);
  const [cms, setCms] = useState<SiteCmsState>(SEED_CMS_STATE);
  const [loading, setLoading] = useState(true);
  const [firestoreSeeded, setFirestoreSeeded] = useState(false);

  const refreshStore = useCallback(async () => {
    setLoading(true);
    try {
      const [fbCats, fbProds, fbSrvs, fbProjs, fbBlogs, fbTests, fbCms] = await Promise.all([
        fetchPublicCategories(false).catch(() => []),
        fetchPublicProducts(false).catch(() => []),
        fetchServices(false).catch(() => []),
        fetchProjects(false).catch(() => []),
        fetchBlogs(false).catch(() => []),
        fetchTestimonials(false).catch(() => []),
        fetchSiteCmsState().catch(() => ({} as SiteCmsFetchResult)),
      ]);

      const { productsReset, ...cmsSections } = fbCms;

      if (fbCats.length > 0) setCategories(fbCats);
      if (fbProds.length > 0) {
        setProducts(fbProds);
        setFirestoreSeeded(true);
      } else if (productsReset) {
        setProducts([]);
        setFirestoreSeeded(false);
      } else {
        setFirestoreSeeded(false);
      }
      if (fbSrvs.length > 0) setServices(fbSrvs);
      if (fbProjs.length > 0) setProjects(fbProjs);
      if (fbBlogs.length > 0) setBlogs(fbBlogs);
      if (fbTests.length > 0) setTestimonials(fbTests);

      if (Object.keys(cmsSections).length > 0) {
        const legacyFounderPortraits = new Set(['/src/assets/images/leader_founder_portrait_1796964728793.jpg']);
        const legacyDirectorPortraits = new Set(['/src/assets/images/leader_director_portrait_1796964728798.jpg']);

        setCms((prev) => {
          const nextFounder = { ...prev.founderMessage, ...(cmsSections.founderMessage || {}) };
          if (!nextFounder.photoUrl || legacyFounderPortraits.has(nextFounder.photoUrl)) {
            nextFounder.photoUrl = prev.founderMessage.photoUrl;
          }

          const nextDirector = { ...prev.directorMessage, ...(cmsSections.directorMessage || {}) };
          if (!nextDirector.photoUrl || legacyDirectorPortraits.has(nextDirector.photoUrl)) {
            nextDirector.photoUrl = prev.directorMessage.photoUrl;
          }

          const nextTeam = (cmsSections.team || prev.team).map((member) => {
            if (member.photoUrl && legacyFounderPortraits.has(member.photoUrl)) {
              return { ...member, photoUrl: prev.founderMessage.photoUrl };
            }
            if (member.photoUrl && legacyDirectorPortraits.has(member.photoUrl)) {
              return { ...member, photoUrl: prev.directorMessage.photoUrl };
            }
            return member;
          });

          return {
            ...prev,
            ...cmsSections,
            general: { ...prev.general, ...(cmsSections.general || {}) },
            seo: { ...prev.seo, ...(cmsSections.seo || {}) },
            navigation: { ...prev.navigation, ...(cmsSections.navigation || {}) },
            hero: normalizeHeroCms(cmsSections.hero, prev.hero),
            about: { ...prev.about, ...(cmsSections.about || {}) },
            founderMessage: nextFounder,
            directorMessage: nextDirector,
            team: nextTeam,
            policies: { ...prev.policies, ...(cmsSections.policies || {}) },
            delivery: { ...prev.delivery, ...(cmsSections.delivery || {}) },
            paymentInstructions: { ...prev.paymentInstructions, ...(cmsSections.paymentInstructions || {}) },
          };
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    if (typeof document !== 'undefined' && cms.seo.siteTitle) {
      document.title = cms.seo.siteTitle;
    }
  }, [cms.seo.siteTitle]);

  const placeOrder: StoreContextValue['placeOrder'] = async (params) => {
    if (user && user.emailVerified && firestoreSeeded) {
      const order = await placeFirestoreOrderTransaction({
        customerId: user.uid,
        ...params,
        deliverySettings: cms.delivery,
      });
      await refreshStore();
      return order;
    }

    // Server-validated quote calculation fallback when guest checkout or unseeded preview
    const catalogById: Record<string, Product> = {};
    for (const p of products) catalogById[p.id] = p;
    const quote = computeAuthoritativeOrderTotals(params.items, catalogById, params.district, cms.delivery);

    const response = await fetch('/api/orders/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: params.items,
        district: params.district,
        catalog: products.map((p) => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          price: p.price,
          discountPrice: p.discountPrice,
          stock: p.stock,
          status: p.status,
          images: p.images,
        })),
        deliverySettings: cms.delivery,
      }),
    });

    const verifiedQuote = response.ok ? await response.json() : quote;
    const orderNumber = generateOrderNumber();
    const nowIso = new Date().toISOString();
    const order: Order = {
      id: orderNumber.toLowerCase(),
      orderNumber,
      customerId: user?.uid || 'guest-checkout',
      customerName: params.customerName.trim(),
      customerEmail: params.customerEmail.trim(),
      customerPhone: params.customerPhone.trim(),
      district: params.district.trim(),
      deliveryAddress: params.deliveryAddress.trim(),
      notes: params.notes?.trim(),
      items: verifiedQuote.items,
      subtotal: verifiedQuote.subtotal,
      deliveryCharge: verifiedQuote.deliveryCharge,
      totalAmount: verifiedQuote.totalAmount,
      paymentMethod: params.paymentMethod,
      paymentStatus: getInitialPaymentStatus(params.paymentMethod),
      paymentReference: params.paymentReference?.trim(),
      orderStatus: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const existingRaw = window.localStorage.getItem(LOCAL_PREVIEW_ORDERS_KEY);
      const list: Order[] = existingRaw ? JSON.parse(existingRaw) : [];
      list.unshift(order);
      window.localStorage.setItem(LOCAL_PREVIEW_ORDERS_KEY, JSON.stringify(list.slice(0, 25)));
    } catch {
      // Ignore storage error
    }

    // Also update local product stock display deterministically for current session
    setProducts((prev) =>
      prev.map((p) => {
        const bought = params.items.find((i) => i.productId === p.id);
        return bought ? { ...p, stock: Math.max(0, p.stock - bought.quantity) } : p;
      }),
    );

    return order;
  };

  const lookupOrderStatus: StoreContextValue['lookupOrderStatus'] = async (orderNumber, phoneLast4) => {
    const cleanNum = orderNumber.trim().toUpperCase();
    const cleanLast4 = phoneLast4.replace(/\D/g, '').slice(-4);
    if (!cleanNum || cleanLast4.length !== 4) return null;

    const fbTracking = await fetchOrderTracking(cleanNum).catch(() => null);
    if (fbTracking) {
      if (fbTracking.phoneLast4 !== cleanLast4) {
        throw new Error('Order number and phone digits do not match.');
      }
      return fbTracking;
    }

    try {
      const existingRaw = window.localStorage.getItem(LOCAL_PREVIEW_ORDERS_KEY);
      const list: Order[] = existingRaw ? JSON.parse(existingRaw) : [];
      const match = list.find((o) => o.orderNumber.toUpperCase() === cleanNum);
      if (!match) return null;
      if (extractPhoneLast4(match.customerPhone) !== cleanLast4) {
        throw new Error('Order number and phone digits do not match.');
      }
      return {
        orderNumber: match.orderNumber,
        district: match.district,
        paymentMethod: match.paymentMethod,
        paymentStatus: match.paymentStatus,
        orderStatus: match.orderStatus,
        totalAmount: match.totalAmount,
        createdAt: match.createdAt,
        updatedAt: match.updatedAt,
      };
    } catch (err) {
      if (err instanceof Error && err.message.includes('do not match')) throw err;
      return null;
    }
  };

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        services,
        projects,
        blogs,
        testimonials,
        cms,
        loading,
        firestoreSeeded,
        refreshStore,
        placeOrder,
        lookupOrderStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
