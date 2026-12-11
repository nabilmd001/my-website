import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  CreditCard,
  Database,
  FileText,
  FolderTree,
  Globe,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  PhoneCall,
  RotateCcw,
  Settings,
  Shield,
  ShoppingCart,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { formatBDT, formatFullDeliveryAddress } from '../../lib/commerce';
import {
  adminFetchAllOperationalData,
  adminResetAccountsAndRevenue,
  adminResetAllProducts,
  fetchBlogs,
  fetchProjects,
  fetchPublicCategories,
  fetchPublicProducts,
  fetchServices,
  fetchSiteCmsState,
  fetchTestimonials,
  seedInitialFirestoreData,
} from '../../services/firestoreService';
import type {
  ActivityLog,
  AdminUserRecord,
  BlogPost,
  Category,
  ContactInquiry,
  InventoryMovement,
  Order,
  PaymentRecord,
  Product,
  ProjectItem,
  ServiceItem,
  Testimonial,
  UserProfile,
} from '../../types/domain';
import {
  CategoriesModule,
  CustomersModule,
  InventoryModule,
  OrdersModule,
  PaymentsModule,
  ProductsModule,
} from './AdminCatalogModules';
import {
  AboutCmsModule,
  ActivityLogsModule,
  AdminUsersAndRolesModule,
  BlogModule,
  ContactCmsModule,
  GeneralSettingsModule,
  HomepageCmsModule,
  LeadershipMessageModule,
  NavigationCmsModule,
  ProjectsModule,
  SeoSettingsModule,
  ServicesModule,
  TestimonialsModule,
} from './AdminCmsAndGovernanceModules';

type AdminModuleId =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'payments'
  | 'services'
  | 'projects'
  | 'blog'
  | 'testimonials'
  | 'founder'
  | 'director'
  | 'homepage'
  | 'about'
  | 'contact'
  | 'navigation'
  | 'seo'
  | 'admins'
  | 'roles'
  | 'logs'
  | 'settings';

const NAV_ITEMS: { id: AdminModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers & Accounts', icon: Users },
  { id: 'payments', label: 'Payments & Revenue', icon: CreditCard },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'projects', label: 'Projects', icon: BarChart3 },
  { id: 'blog', label: 'Blog', icon: BookOpen },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'founder', label: 'Founder Message', icon: UserCheck },
  { id: 'director', label: 'Director Message', icon: UserCheck },
  { id: 'homepage', label: 'Homepage CMS', icon: Home },
  { id: 'about', label: 'About Us CMS', icon: Building2 },
  { id: 'contact', label: 'Contact Information', icon: PhoneCall },
  { id: 'navigation', label: 'Website Navigation', icon: Globe },
  { id: 'seo', label: 'SEO Settings', icon: FileText },
  { id: 'admins', label: 'Admin Users', icon: Shield },
  { id: 'roles', label: 'Role Management', icon: Shield },
  { id: 'logs', label: 'Activity Logs', icon: Activity },
  { id: 'settings', label: 'General Settings', icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const { user, authReady, isAdmin, adminRole, signInWithGoogle, signInWithEmail, logout } = useAuth();
  const { cms, products: storeProducts, categories: storeCategories, services: storeServices, projects: storeProjects, blogs: storeBlogs, testimonials: storeTestimonials, refreshStore, firestoreSeeded } = useStore();

  const [activeModule, setActiveModule] = useState<AdminModuleId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // Live Admin Operational Datasets
  const [products, setProducts] = useState<Product[]>(storeProducts);
  const [categories, setCategories] = useState<Category[]>(storeCategories);
  const [services, setServices] = useState<ServiceItem[]>(storeServices);
  const [projects, setProjects] = useState<ProjectItem[]>(storeProjects);
  const [blogs, setBlogs] = useState<BlogPost[]>(storeBlogs);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(storeTestimonials);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [inventory, setInventory] = useState<InventoryMovement[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // Feedback & Confirmation Dialog
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    body: string;
    action: () => Promise<void>;
  } | null>(null);

  // Admin Login Form
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [authErr, setAuthErr] = useState<string | null>(null);

  const notifySuccess = (text: string) => {
    setToast({ type: 'ok', text });
    window.setTimeout(() => setToast(null), 3200);
  };

  const notifyError = (text: string) => {
    setToast({ type: 'err', text });
    window.setTimeout(() => setToast(null), 4500);
  };

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [op, fbCats, fbProds, fbSrvs, fbProjs, fbBlogs, fbTests, fbCms] = await Promise.all([
        adminFetchAllOperationalData(),
        fetchPublicCategories(true),
        fetchPublicProducts(true),
        fetchServices(true),
        fetchProjects(true),
        fetchBlogs(true),
        fetchTestimonials(true),
        fetchSiteCmsState().catch(() => ({ productsReset: false })),
      ]);
      setOrders(op.orders);
      setPayments(op.payments);
      setCustomers(op.customers);
      setInventory(op.inventory);
      setAdmins(op.admins);
      setInquiries(op.inquiries);
      setLogs(op.logs);
      if (fbCats.length) setCategories(fbCats);
      if (fbProds.length || fbCms.productsReset) setProducts(fbProds);
      if (fbSrvs.length) setServices(fbSrvs);
      if (fbProjs.length) setProjects(fbProjs);
      if (fbBlogs.length) setBlogs(fbBlogs);
      if (fbTests.length) setTestimonials(fbTests);
      await refreshStore();
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Unable to fetch Firestore admin data.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, refreshStore]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAllAdminData();
    }
  }, [authReady, isAdmin, loadAllAdminData]);

  // Auth Gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-6 text-sm text-slate-600">
        Verifying administrative session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-8">
          <p className="text-xs font-semibold text-[#2563EB] mb-1">GENIUS IT SOLUTIONS</p>
          <h1 className="font-display text-2xl font-bold text-[#10233F] mb-2">
            Admin Panel
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in with your authorized administrator account to manage products, orders, payments, and website content.
          </p>

          <button
            type="button"
            onClick={async () => {
              setAuthErr(null);
              try {
                await signInWithGoogle();
              } catch (err) {
                setAuthErr(err instanceof Error ? err.message : 'Google Sign-In failed.');
              }
            }}
            className="w-full py-2.5 px-4 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] mb-4"
          >
            Sign In with Google
          </button>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setAuthErr(null);
              try {
                await signInWithEmail(adminEmail, adminPass);
              } catch (err) {
                setAuthErr(err instanceof Error ? err.message : 'Sign-in failed.');
              }
            }}
            className="space-y-3 pt-4 border-t border-slate-200"
          >
            <div>
              <label htmlFor="adm-email" className="block text-xs font-medium text-slate-700 mb-1">Admin Email</label>
              <input id="adm-email" type="email" required value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="adm-pass" className="block text-xs font-medium text-slate-700 mb-1">Password</label>
              <input id="adm-pass" type="password" required value={adminPass} onChange={(e) => setAdminPass(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
            {authErr && <p role="alert" className="text-xs text-red-700">{authErr}</p>}
            <button type="submit" className="w-full py-2 border border-slate-300 text-sm font-semibold text-[#10233F] rounded-md hover:border-[#10233F]">
              Sign In with Email
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <Link to="/" className="text-xs font-medium text-[#2563EB]">← Return to Public Storefront</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-8 text-center">
          <h1 className="font-display text-xl font-bold text-[#10233F] mb-2">
            Administrative Access Required
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Signed in as <span className="font-medium text-[#10233F]">{user.email}</span>. This account does not hold an active administrator role in the admins registry.
          </p>
          <div className="flex justify-center gap-3">
            <Link to="/" className="px-4 py-2 bg-[#10233F] text-white text-sm font-semibold rounded-md">
              Go to Storefront
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="px-4 py-2 border border-slate-300 text-sm font-semibold rounded-md"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingVerifications = payments.filter((p) => p.status === 'pending_verification').length;
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  const handleResetAllProducts = async () => {
    try {
      const res = await adminResetAllProducts();
      setProducts([]);
      setInventory([]);
      await loadAllAdminData();
      notifySuccess(`All products cleared (${res.deletedProducts} removed).`);
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Failed to reset products.');
    }
  };

  const handleResetAccountsAndRevenue = async () => {
    try {
      const res = await adminResetAccountsAndRevenue();
      setOrders([]);
      setPayments([]);
      setCustomers([]);
      setInquiries([]);
      setInventory([]);
      await loadAllAdminData();
      notifySuccess(
        `All revenue and account data deleted (${res.deletedOrders} orders, ${res.deletedPayments} payments, ${res.deletedCustomers} accounts).`,
      );
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Failed to reset accounts and revenue.');
    }
  };

  const commonProps = {
    onSuccess: notifySuccess,
    onError: notifyError,
    onRefresh: loadAllAdminData,
    onConfirm: (title: string, body: string, action: () => Promise<void>) =>
      setConfirmState({ title, body, action }),
    onResetAllProducts: handleResetAllProducts,
    onResetAccountsAndRevenue: handleResetAccountsAndRevenue,
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === activeModule);

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#10233F] text-slate-300 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
          <Link to="/" className="font-display text-sm font-bold text-white tracking-tight whitespace-nowrap">
            GENIUS IT ADMIN
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5" aria-label="Admin Modules">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveModule(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors text-left ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs">
          <p className="text-white font-medium truncate">{user.email}</p>
          <p className="text-slate-400 capitalize mt-0.5">{adminRole?.replace(/_/g, ' ')}</p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 text-slate-600 hover:text-[#10233F]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 flex items-center gap-2">
              <span>Admin</span>
              <span>/</span>
              <span className="font-semibold text-[#10233F]">{activeNav?.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md text-slate-700 hover:border-[#10233F] whitespace-nowrap"
            >
              View Storefront
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-red-700 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full mx-auto">
          {toast && (
            <div
              role="status"
              className={`mb-6 px-4 py-3 rounded-md border text-sm font-medium ${
                toast.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {toast.text}
            </div>
          )}

          {loadingData && (
            <p className="text-xs text-slate-500 mb-4">Synchronizing live Firestore records...</p>
          )}

          {activeModule === 'dashboard' && (
            <div className="space-y-8">
              {!firestoreSeeded && (
                <div className="bg-white border border-blue-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#10233F]">
                      Initialize Cloud Firestore Catalog & CMS
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Populate your live Firestore database with the 8 hardware categories, starter products, IT services, projects, blog articles, and CMS defaults.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await seedInitialFirestoreData();
                        await loadAllAdminData();
                        notifySuccess('Initial catalog and CMS data synced to Firestore.');
                      } catch (err) {
                        notifyError(err instanceof Error ? err.message : 'Seed failed.');
                      }
                    }}
                    className="px-4 py-2.5 bg-[#2563EB] text-white text-xs font-semibold rounded-md hover:bg-blue-700 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Database className="w-4 h-4" />
                    <span>Sync Initial Catalog to Firestore</span>
                  </button>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-lg px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[#10233F]">
                    Executive Overview & Quick Data Reset
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Clear all revenue, orders, payments, and customer account data or wipe the product catalog in one click.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Reset All Products',
                        body: 'This will permanently delete every product and stock movement record from Firestore.',
                        action: handleResetAllProducts,
                      })
                    }
                    className="px-3.5 py-2 bg-white text-red-700 border border-red-300 text-xs font-semibold rounded-md hover:bg-red-50 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Products</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Reset All Accounts & Revenue',
                        body: 'This will permanently delete all revenue totals, orders, payment transactions, customer accounts, saved addresses, and inquiries.',
                        action: handleResetAccountsAndRevenue,
                      })
                    }
                    className="px-3.5 py-2 bg-red-600 text-white text-xs font-semibold rounded-md hover:bg-red-700 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Accounts & Revenue</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <p className="text-xs text-slate-500">Gross Order Revenue</p>
                  <p className="font-mono text-2xl font-bold text-[#10233F] mt-1 tabular-nums">
                    {formatBDT(totalRevenue)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{orders.length} total orders</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <p className="text-xs text-slate-500">Pending Payment Verification</p>
                  <p className="font-mono text-2xl font-bold text-[#10233F] mt-1 tabular-nums">
                    {pendingVerifications}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">bKash / Nagad TrxID queue</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <p className="text-xs text-slate-500">Active Products</p>
                  <p className="font-mono text-2xl font-bold text-[#10233F] mt-1 tabular-nums">
                    {products.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{lowStockCount} low-stock items (≤ 5)</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <p className="text-xs text-slate-500">Open Inquiries</p>
                  <p className="font-mono text-2xl font-bold text-[#10233F] mt-1 tabular-nums">
                    {inquiries.filter((i) => i.status === 'new').length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{customers.length} registered accounts</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-base font-bold text-[#10233F]">Recent Orders</h2>
                  <button type="button" onClick={() => setActiveModule('orders')} className="text-xs font-semibold text-[#2563EB]">
                    Manage All Orders →
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-slate-500">No Firestore orders recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-2 pr-3">Order #</th>
                          <th className="py-2 pr-3">Customer</th>
                          <th className="py-2 pr-3">Delivery Address</th>
                          <th className="py-2 pr-3">Payment</th>
                          <th className="py-2 pr-3">Status</th>
                          <th className="py-2 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {orders.slice(0, 6).map((o) => (
                          <tr key={o.id}>
                            <td className="py-2.5 pr-3 font-mono text-xs font-semibold whitespace-nowrap">{o.orderNumber}</td>
                            <td className="py-2.5 pr-3 text-xs">
                              <p className="font-medium text-[#10233F]">{o.customerName}</p>
                              <p className="text-slate-500">{o.customerPhone}</p>
                            </td>
                            <td className="py-2.5 pr-3 text-xs text-slate-600 max-w-xs break-words">
                              {formatFullDeliveryAddress(o.deliveryAddress, o.district)}
                            </td>
                            <td className="py-2.5 pr-3 text-xs uppercase whitespace-nowrap">{o.paymentMethod}</td>
                            <td className="py-2.5 pr-3 text-xs capitalize whitespace-nowrap">{o.orderStatus}</td>
                            <td className="py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">{formatBDT(o.totalAmount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeModule === 'products' && <ProductsModule {...commonProps} products={products} categories={categories} />}
          {activeModule === 'categories' && <CategoriesModule {...commonProps} categories={categories} />}
          {activeModule === 'inventory' && <InventoryModule {...commonProps} products={products} movements={inventory} />}
          {activeModule === 'orders' && <OrdersModule {...commonProps} orders={orders} />}
          {activeModule === 'customers' && <CustomersModule {...commonProps} customers={customers} inquiries={inquiries} />}
          {activeModule === 'payments' && <PaymentsModule {...commonProps} payments={payments} />}
          {activeModule === 'services' && <ServicesModule {...commonProps} services={services} />}
          {activeModule === 'projects' && <ProjectsModule {...commonProps} projects={projects} />}
          {activeModule === 'blog' && <BlogModule {...commonProps} blogs={blogs} />}
          {activeModule === 'testimonials' && <TestimonialsModule {...commonProps} testimonials={testimonials} />}
          {activeModule === 'founder' && <LeadershipMessageModule key="founderMessage" {...commonProps} which="founderMessage" cms={cms} />}
          {activeModule === 'director' && <LeadershipMessageModule key="directorMessage" {...commonProps} which="directorMessage" cms={cms} />}
          {activeModule === 'homepage' && <HomepageCmsModule {...commonProps} cms={cms} />}
          {activeModule === 'about' && <AboutCmsModule {...commonProps} cms={cms} />}
          {activeModule === 'contact' && <ContactCmsModule {...commonProps} cms={cms} />}
          {activeModule === 'navigation' && <NavigationCmsModule {...commonProps} cms={cms} />}
          {activeModule === 'seo' && <SeoSettingsModule {...commonProps} cms={cms} />}
          {(activeModule === 'admins' || activeModule === 'roles') && <AdminUsersAndRolesModule {...commonProps} admins={admins} />}
          {activeModule === 'logs' && <ActivityLogsModule logs={logs} />}
          {activeModule === 'settings' && <GeneralSettingsModule {...commonProps} cms={cms} />}
        </main>
      </div>

      {/* Confirmation Dialog */}
      {confirmState && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-lg max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#10233F]">{confirmState.title}</h3>
            <p className="text-sm text-slate-600">{confirmState.body}</p>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setConfirmState(null)} className="px-4 py-2 text-sm border border-slate-300 rounded-md">
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmState.action;
                  setConfirmState(null);
                  await fn();
                }}
                className="px-4 py-2 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
