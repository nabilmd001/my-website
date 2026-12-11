export type AdminRole =
  | 'super_admin'
  | 'admin'
  | 'product_manager'
  | 'order_manager'
  | 'content_manager';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad';

export type PaymentStatus =
  | 'pending_cod'
  | 'pending_verification'
  | 'verified'
  | 'rejected';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  brand: string;
  shortDescription: string;
  description: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  status: 'active' | 'draft' | 'archived';
  featured: boolean;
  warranty: string;
  images: string[];
  specs: ProductSpec[];
}

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  image: string;
  maxStock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  district: string;
  deliveryAddress: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  orderStatus: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  method: PaymentMethod;
  amount: number;
  transactionId?: string;
  senderNumber?: string;
  status: PaymentStatus;
  verifiedBy?: string;
  verificationNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: 'order_deduction' | 'admin_adjustment' | 'restock' | 'order_cancellation';
  referenceId?: string;
  actorId: string;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  deliverables: string[];
  category: 'solution' | 'service';
  displayOrder: number;
  published: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  clientName: string;
  sector: string;
  location: string;
  summary: string;
  outcomeMetric: string;
  imageUrl?: string;
  featured: boolean;
  published: boolean;
  completedYear: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  authorName: string;
  readTime: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  published: boolean;
  publishedAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  role: string;
  organization: string;
  quote: string;
  published: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  department: string;
  bio: string;
  photoUrl?: string;
}

export interface LeadershipMessage {
  name: string;
  designation: string;
  photoUrl: string;
  headline: string;
  message: string;
  signatureTitle: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  companyName: string;
  defaultDistrict: string;
  defaultAddress: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  district: string;
  streetAddress: string;
  isDefault: boolean;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  createdAt?: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  module: string;
  targetId?: string;
  details?: string;
  createdAt: string;
}

export interface DeliverySettings {
  dhakaMetroFee: number;
  dhakaSuburbFee: number;
  outsideDhakaFee: number;
  freeDeliveryThreshold: number;
  estimatedDaysDhaka: string;
  estimatedDaysNationwide: string;
}

export interface PaymentInstructions {
  bkashMerchantNumber: string;
  nagadMerchantNumber: string;
  bkashInstructions: string;
  nagadInstructions: string;
  codEnabled: boolean;
  bkashEnabled: boolean;
  nagadEnabled: boolean;
}

export type HeroAnimationStyle = 'classic-slide' | 'editorial-fade' | 'ken-burns';

export interface HeroBannerSlide {
  id: string;
  imageUrl: string;
  eyebrow?: string;
  headline?: string;
  subheadline?: string;
  ctaLabel?: string;
  ctaPath?: string;
  active: boolean;
}

export interface HeroSliderSettings {
  animationStyle: HeroAnimationStyle;
  autoplay: boolean;
  intervalSeconds: number;
  pauseOnHover: boolean;
}

export interface SiteCmsState {
  general: {
    companyName: string;
    tagline: string;
    supportEmail: string;
    supportPhone: string;
    hotline: string;
    officeAddress: string;
    businessHours: string;
    logoUrl?: string;
    socialLinks: {
      facebook: string;
      linkedin: string;
      youtube: string;
    };
  };
  seo: {
    siteTitle: string;
    metaDescription: string;
    keywords: string;
  };
  navigation: {
    primaryLinks: { label: string; path: string }[];
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaPath: string;
    secondaryCtaLabel: string;
    secondaryCtaPath: string;
    bannerImageUrl: string;
    banners?: HeroBannerSlide[];
    slider?: HeroSliderSettings;
  };
  trustIndicators: { label: string; value: string }[];
  whyChooseUs: { title: string; description: string }[];
  about: {
    headline: string;
    overview: string;
    mission: string;
    vision: string;
    foundedYear: string;
    headquarters: string;
  };
  founderMessage: LeadershipMessage;
  directorMessage: LeadershipMessage;
  team: TeamMember[];
  faqs: FaqItem[];
  policies: {
    privacyPolicy: string;
    termsConditions: string;
    returnRefundPolicy: string;
    warrantyPolicy: string;
  };
  delivery: DeliverySettings;
  paymentInstructions: PaymentInstructions;
}
