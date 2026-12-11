import React, { useMemo, useState } from 'react';
import { Copy, Eye, MapPin, Plus, RotateCcw, Search, Trash2, Upload, X } from 'lucide-react';
import { formatBDT, formatFullDeliveryAddress, matchesOrderSearch } from '../../lib/commerce';
import {
  adminAdjustInventoryStock,
  adminDeleteCategory,
  adminDeleteProduct,
  adminSaveCategory,
  adminSaveProduct,
  adminUpdateInquiryStatus,
  adminUpdateOrderStatus,
  adminVerifyPayment,
  sanitizeId,
  toSlug,
  uploadAssetToStorage,
} from '../../services/firestoreService';
import type {
  Category,
  ContactInquiry,
  InventoryMovement,
  Order,
  OrderStatus,
  PaymentRecord,
  Product,
  UserProfile,
} from '../../types/domain';

interface CommonProps {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onRefresh: () => Promise<void>;
  onConfirm: (title: string, body: string, action: () => Promise<void>) => void;
  onResetAllProducts?: () => Promise<void>;
  onResetAccountsAndRevenue?: () => Promise<void>;
}

// ----------------------------------------------------------------------------
// 2. PRODUCTS MODULE
// ----------------------------------------------------------------------------
export const ProductsModule: React.FC<
  CommonProps & { products: Product[]; categories: Category[] }
> = ({ products, categories, onSuccess, onError, onRefresh, onConfirm, onResetAllProducts }) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (!q) return true;
      return `${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q);
    });
  }, [products, search, catFilter]);

  const startNew = () => {
    const firstCat = categories[0] || { id: 'cat-routers', name: 'Routers' };
    setEditing({
      id: '',
      name: '',
      slug: '',
      sku: `GIT-${Math.floor(1000 + Math.random() * 9000)}`,
      categoryId: firstCat.id,
      categoryName: firstCat.name,
      brand: '',
      shortDescription: '',
      description: '',
      price: 0,
      discountPrice: null,
      stock: 10,
      status: 'active',
      featured: false,
      warranty: '1 Year Official Warranty',
      images: [],
      specs: [{ label: 'Interface', value: 'Gigabit Ethernet' }],
    });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const url = await uploadAssetToStorage('products', file);
      setEditing({ ...editing, images: [url, ...editing.images.slice(0, 4)] });
      onSuccess('Product photo uploaded.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      inputEl.value = '';
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const cat = categories.find((c) => c.id === editing.categoryId);
      await adminSaveProduct({
        ...editing,
        id: editing.id || `prod-${toSlug(editing.name)}`,
        slug: editing.slug || toSlug(editing.name),
        categoryName: cat?.name || editing.categoryName,
      });
      setEditing(null);
      await onRefresh();
      onSuccess('Product saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save product.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or SKU..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {onResetAllProducts && (
            <button
              type="button"
              onClick={() =>
                onConfirm(
                  'Reset All Products',
                  'This will permanently delete every product and stock movement record from Firestore. You can add new products or re-sync the starter catalog anytime from Dashboard.',
                  async () => {
                    await onResetAllProducts();
                  },
                )
              }
              className="px-4 py-2 bg-white text-red-700 border border-red-300 text-sm font-semibold rounded-md hover:bg-red-50 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Products</span>
            </button>
          )}
          <button
            type="button"
            onClick={startNew}
            className="px-4 py-2 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-[#10233F]">
              {editing.id ? 'Edit Product' : 'Create New Product'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-xs text-slate-500 hover:text-[#10233F]">
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Product Name *</label>
              <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SKU *</label>
              <input required value={editing.sku} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Brand *</label>
              <input required value={editing.brand} onChange={(e) => setEditing({ ...editing, brand: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={editing.categoryId}
                onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
              >
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Price (BDT) *</label>
              <input type="number" min={0} required value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Discount Price (BDT)</label>
              <input
                type="number"
                min={0}
                value={editing.discountPrice ?? ''}
                onChange={(e) => setEditing({ ...editing, discountPrice: e.target.value ? Number(e.target.value) : null })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Stock Qty *</label>
              <input type="number" min={0} required value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
              <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as Product['status'] })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white">
                <option value="active">Active (Published)</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Warranty</label>
              <input value={editing.warranty} onChange={(e) => setEditing({ ...editing, warranty: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
                <span>Featured on Homepage</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Short Description</label>
            <input value={editing.shortDescription} onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Description</label>
            <textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Primary Image URL</label>
                <input
                  value={editing.images[0]?.startsWith('data:') ? '' : (editing.images[0] || '')}
                  onChange={(e) => setEditing({ ...editing, images: e.target.value ? [e.target.value, ...editing.images.slice(1)] : editing.images.slice(1) })}
                  placeholder={editing.images[0]?.startsWith('data:') ? 'Uploaded photo active — or paste image URL' : '/src/assets/images/...'}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-md text-xs font-semibold text-[#10233F] cursor-pointer hover:bg-slate-50">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload Product Photo'}</span>
                  <input type="file" accept="image/*" disabled={uploading} onChange={handleUpload} className="sr-only" />
                </label>
              </div>
            </div>
            {editing.images.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {editing.images.map((imgUrl, idx) => (
                  <div key={`${idx}-${imgUrl.slice(0, 24)}`} className="relative w-16 h-16 rounded border border-slate-200 overflow-hidden bg-[#F7F9FC]">
                    <img src={imgUrl} alt={`Product preview ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label={`Remove product photo ${idx + 1}`}
                      onClick={() => setEditing({ ...editing, images: editing.images.filter((_, i) => i !== idx) })}
                      className="absolute top-0.5 right-0.5 p-0.5 bg-white/90 text-red-600 rounded hover:bg-white"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm border border-slate-300 rounded-md">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 text-sm font-semibold bg-[#10233F] text-white rounded-md hover:bg-[#2563EB]">
              Save Product
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-xs">
                  No products found. Click “Add Product” to create one or re-sync the starter catalog from Dashboard.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-medium text-[#10233F]">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.sku}</td>
                  <td className="px-4 py-3 text-slate-600">{p.categoryName}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatBDT(p.discountPrice ?? p.price)}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{p.stock}</td>
                  <td className="px-4 py-3 capitalize text-xs">{p.status}</td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onClick={() => setEditing(p)} className="text-xs font-semibold text-[#2563EB] hover:underline">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirm('Delete Product', `Delete "${p.name}" from Firestore?`, async () => {
                          await adminDeleteProduct(p.id);
                          await onRefresh();
                          onSuccess('Product deleted.');
                        })
                      }
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 3. CATEGORIES MODULE
// ----------------------------------------------------------------------------
export const CategoriesModule: React.FC<CommonProps & { categories: Category[] }> = ({
  categories,
  onSuccess,
  onError,
  onRefresh,
  onConfirm,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState(categories.length + 1);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveCategory({
        id: editingId || sanitizeId(`cat-${toSlug(name)}`),
        name,
        slug: toSlug(name),
        description,
        displayOrder,
        active: true,
      });
      setName('');
      setDescription('');
      setEditingId(null);
      await onRefresh();
      onSuccess('Category saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save category.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono text-xs">{c.displayOrder}</td>
                <td className="px-4 py-3 font-medium text-[#10233F]">{c.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{c.slug}</td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(c.id);
                      setName(c.name);
                      setDescription(c.description);
                      setDisplayOrder(c.displayOrder);
                    }}
                    className="text-xs font-semibold text-[#2563EB]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onConfirm('Delete Category', `Delete category "${c.name}"?`, async () => {
                        await adminDeleteCategory(c.id);
                        await onRefresh();
                        onSuccess('Category deleted.');
                      })
                    }
                    className="text-xs font-semibold text-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#10233F]">
          {editingId ? 'Edit Category' : 'Add Category'}
        </h3>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Category Name *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Display Order</label>
          <input type="number" min={1} value={displayOrder} onChange={(e) => setDisplayOrder(Number(e.target.value))} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="px-4 py-2 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB]">
            {editingId ? 'Update' : 'Save Category'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setName(''); setDescription(''); }} className="px-4 py-2 text-sm border border-slate-300 rounded-md">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 4. INVENTORY MODULE
// ----------------------------------------------------------------------------
export const InventoryModule: React.FC<
  CommonProps & { products: Product[]; movements: InventoryMovement[] }
> = ({ products, movements, onSuccess, onError, onRefresh }) => {
  const [stockDrafts, setStockDrafts] = useState<Record<string, number>>({});

  const handleApplyStock = async (prod: Product) => {
    const target = stockDrafts[prod.id] ?? prod.stock;
    try {
      await adminAdjustInventoryStock(prod, target, target > prod.stock ? 'restock' : 'admin_adjustment');
      await onRefresh();
      onSuccess(`Updated ${prod.sku} stock to ${target}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Stock adjustment failed.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-bold text-[#10233F]">Live Stock Levels</h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3 text-right">Current Stock</th>
              <th className="px-4 py-3 text-right">New Stock</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                <td className="px-4 py-3 font-medium text-[#10233F]">{p.name}</td>
                <td className={`px-4 py-3 text-right font-mono tabular-nums ${p.stock <= 5 ? 'text-red-700 font-bold' : ''}`}>
                  {p.stock}
                </td>
                <td className="px-4 py-3 text-right">
                  <input
                    type="number"
                    min={0}
                    aria-label={`New stock quantity for ${p.name}`}
                    value={stockDrafts[p.id] ?? p.stock}
                    onChange={(e) => setStockDrafts({ ...stockDrafts, [p.id]: Number(e.target.value) })}
                    className="w-24 px-2 py-1 text-right font-mono text-sm border border-slate-300 rounded"
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleApplyStock(p)}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#10233F] text-white rounded hover:bg-[#2563EB]"
                  >
                    Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-bold text-[#10233F]">Inventory Audit Ledger</h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3 text-right">Delta</th>
              <th className="px-4 py-3 text-right">New Stock</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {movements.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500 text-xs">No inventory movements recorded yet.</td></tr>
            ) : (
              movements.slice(0, 25).map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-2.5 font-mono text-xs">{m.sku}</td>
                  <td className="px-4 py-2.5 text-xs capitalize">{m.reason.replace(/_/g, ' ')}</td>
                  <td className={`px-4 py-2.5 text-right font-mono text-xs ${m.delta < 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                    {m.delta > 0 ? `+${m.delta}` : m.delta}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs">{m.newStock}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{new Date(m.createdAt).toLocaleString('en-BD')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 5. ORDERS MODULE
// ----------------------------------------------------------------------------
export const OrdersModule: React.FC<CommonProps & { orders: Order[] }> = ({
  orders,
  onSuccess,
  onError,
  onRefresh,
  onConfirm,
  onResetAccountsAndRevenue,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const pageSize = 10;

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.orderStatus !== statusFilter) return false;
      return matchesOrderSearch(o, search);
    });
  }, [orders, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    try {
      await adminUpdateOrderStatus(order, nextStatus);
      await onRefresh();
      if (selectedOrder?.id === order.id) {
        setSelectedOrder({ ...order, orderStatus: nextStatus });
      }
      onSuccess(`Order ${order.orderNumber} updated to ${nextStatus}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to update order.');
    }
  };

  const handleCopyAddress = async (order: Order) => {
    const full = `${order.customerName}\n${order.customerPhone}\n${formatFullDeliveryAddress(order.deliveryAddress, order.district)}`;
    try {
      await navigator.clipboard.writeText(full);
      onSuccess(`Delivery address copied for ${order.orderNumber}.`);
    } catch {
      onError('Unable to copy address to clipboard.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search order #, customer, phone, or address..."
            className="flex-1 min-w-[240px] max-w-md px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md"
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value as 'all' | OrderStatus); setPage(1); }}
            className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
          >
            <option value="all">All Order Statuses</option>
            {(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        {onResetAccountsAndRevenue && (
          <button
            type="button"
            onClick={() =>
              onConfirm(
                'Reset All Revenue & Accounts Data',
                'This will permanently delete all orders, revenue totals, payment records, customer accounts, saved addresses, and inquiries.',
                async () => {
                  await onResetAccountsAndRevenue();
                },
              )
            }
            className="px-4 py-2 bg-white text-red-700 border border-red-300 text-xs font-semibold rounded-md hover:bg-red-50 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Revenue & Accounts</span>
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Delivery Address</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paged.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-xs">No orders match the current filter.</td></tr>
            ) : (
              paged.map((o) => (
                <tr key={o.id} className="align-top hover:bg-slate-50/50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#10233F] whitespace-nowrap">
                    <p>{o.orderNumber}</p>
                    <p className="font-sans font-normal text-slate-500 mt-0.5">
                      {new Date(o.createdAt).toLocaleDateString('en-BD')}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#172033]">{o.customerName}</p>
                    <p className="text-xs font-mono text-slate-600">{o.customerPhone}</p>
                    <p className="text-xs text-slate-500">{o.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="text-xs text-[#172033] leading-snug break-words">
                      {o.deliveryAddress || '—'}
                    </p>
                    <p className="text-xs font-medium text-[#2563EB] mt-0.5">{o.district}</p>
                    {o.notes && (
                      <p className="text-xs text-slate-500 mt-1 italic break-words">
                        Note: {o.notes}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    <span className="uppercase font-medium text-[#10233F]">{o.paymentMethod}</span>
                    <span className="block text-slate-500 capitalize">{o.paymentStatus.replace(/_/g, ' ')}</span>
                    {o.paymentReference && (
                      <span className="block font-mono text-slate-600 mt-0.5">TrxID: {o.paymentReference}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    {formatBDT(o.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Order status for ${o.orderNumber}`}
                      value={o.orderStatus}
                      onChange={(e) => handleStatusChange(o, e.target.value as OrderStatus)}
                      className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white capitalize"
                    >
                      {(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      aria-label={`View full details for order ${o.orderNumber}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#10233F] border border-slate-300 rounded hover:border-[#2563EB] hover:text-[#2563EB]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 border border-slate-300 rounded disabled:opacity-40">Prev</button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 border border-slate-300 rounded disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-detail-heading"
        >
          <div className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">Order Specification & Shipping Label</p>
                <h3 id="order-detail-heading" className="font-mono text-lg font-bold text-[#10233F] mt-0.5">
                  {selectedOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Placed {new Date(selectedOrder.createdAt).toLocaleString('en-BD')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="p-1.5 text-slate-500 hover:text-[#10233F] border border-slate-200 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#F7F9FC] border border-slate-200 rounded-md p-4 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Customer Contact</p>
                <p className="text-sm font-bold text-[#10233F]">{selectedOrder.customerName}</p>
                <p className="text-xs font-mono text-slate-700">{selectedOrder.customerPhone}</p>
                <p className="text-xs text-slate-600">{selectedOrder.customerEmail}</p>
              </div>

              <div className="bg-[#F7F9FC] border border-slate-200 rounded-md p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Full Delivery Address</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyAddress(selectedOrder)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#10233F]"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <p className="text-sm font-medium text-[#10233F] leading-relaxed break-words">
                  {formatFullDeliveryAddress(selectedOrder.deliveryAddress, selectedOrder.district)}
                </p>
                <p className="text-xs text-slate-600">District: {selectedOrder.district}</p>
                {selectedOrder.notes && (
                  <p className="text-xs text-slate-600 pt-1 border-t border-slate-200">
                    <strong className="text-[#10233F]">Order Notes:</strong> {selectedOrder.notes}
                  </p>
                )}
              </div>
            </div>

            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F7F9FC] border-b border-slate-200 text-slate-600 uppercase">
                  <tr>
                    <th className="px-3 py-2.5">Item</th>
                    <th className="px-3 py-2.5">SKU</th>
                    <th className="px-3 py-2.5 text-right">Qty</th>
                    <th className="px-3 py-2.5 text-right">Unit Price</th>
                    <th className="px-3 py-2.5 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedOrder.items.map((item) => (
                    <tr key={`${item.productId}-${item.sku}`}>
                      <td className="px-3 py-2.5 font-medium text-[#10233F]">{item.name}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-500">{item.sku}</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">{item.quantity}</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">{formatBDT(item.unitPrice)}</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums font-semibold">{formatBDT(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-200 text-xs">
              <div className="space-y-1 text-slate-600">
                <p>
                  <strong className="text-[#10233F]">Payment:</strong>{' '}
                  <span className="uppercase">{selectedOrder.paymentMethod}</span> ·{' '}
                  <span className="capitalize">{selectedOrder.paymentStatus.replace(/_/g, ' ')}</span>
                </p>
                {selectedOrder.paymentReference && (
                  <p>
                    <strong className="text-[#10233F]">TrxID / Reference:</strong>{' '}
                    <span className="font-mono">{selectedOrder.paymentReference}</span>
                  </p>
                )}
              </div>
              <div className="text-right space-y-1 font-mono tabular-nums">
                <p className="text-slate-600">Subtotal: {formatBDT(selectedOrder.subtotal)}</p>
                <p className="text-slate-600">Delivery: {formatBDT(selectedOrder.deliveryCharge)}</p>
                <p className="text-sm font-bold text-[#10233F]">Total: {formatBDT(selectedOrder.totalAmount)}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------------------------------
// 6. CUSTOMERS & INQUIRIES MODULE
// ----------------------------------------------------------------------------
export const CustomersModule: React.FC<
  CommonProps & { customers: UserProfile[]; inquiries: ContactInquiry[] }
> = ({ customers, inquiries, onSuccess, onError, onRefresh, onConfirm, onResetAccountsAndRevenue }) => {
  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#10233F]">Registered Customer Accounts</h3>
            <p className="text-xs text-slate-500 mt-0.5">Customer profiles, contact numbers, delivery addresses, and inquiry records</p>
          </div>
          {onResetAccountsAndRevenue && (
            <button
              type="button"
              onClick={() =>
                onConfirm(
                  'Reset All Accounts & Revenue',
                  'This will permanently delete all registered customer accounts, saved addresses, orders, payment records, revenue totals, and inquiries.',
                  async () => {
                    await onResetAccountsAndRevenue();
                  },
                )
              }
              className="px-3.5 py-2 bg-red-600 text-white text-xs font-semibold rounded-md hover:bg-red-700 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Accounts & Revenue</span>
            </button>
          )}
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Default Delivery Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500 text-xs">No registered customer profiles yet.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c.uid}>
                  <td className="px-4 py-3 font-medium text-[#10233F]">{c.displayName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{c.email}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{c.companyName || '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate-700 max-w-xs break-words">
                    {formatFullDeliveryAddress(c.defaultAddress, c.defaultDistrict || 'Dhaka')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-bold text-[#10233F]">Corporate & Contact Inquiries</h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Sender</th>
              <th className="px-4 py-3">Subject & Message</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inquiries.length === 0 ? (
              <tr><td colSpan={3} className="px-4 py-6 text-center text-slate-500 text-xs">No contact inquiries submitted yet.</td></tr>
            ) : (
              inquiries.map((inq) => (
                <tr key={inq.id}>
                  <td className="px-4 py-3 align-top">
                    <p className="font-medium text-[#10233F]">{inq.name}</p>
                    <p className="text-xs text-slate-500">{inq.email} {inq.phone ? `· ${inq.phone}` : ''}</p>
                  </td>
                  <td className="px-4 py-3 align-top max-w-md">
                    <p className="font-semibold text-xs text-[#10233F]">{inq.subject}</p>
                    <p className="text-xs text-slate-600 mt-1">{inq.message}</p>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <select
                      value={inq.status}
                      onChange={async (e) => {
                        try {
                          await adminUpdateInquiryStatus(inq.id, e.target.value as ContactInquiry['status']);
                          await onRefresh();
                          onSuccess('Inquiry status updated.');
                        } catch (err) {
                          onError(err instanceof Error ? err.message : 'Update failed.');
                        }
                      }}
                      className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white capitalize"
                    >
                      <option value="new">new</option>
                      <option value="reviewed">reviewed</option>
                      <option value="resolved">resolved</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 7. PAYMENTS VERIFICATION MODULE
// ----------------------------------------------------------------------------
export const PaymentsModule: React.FC<CommonProps & { payments: PaymentRecord[] }> = ({
  payments,
  onSuccess,
  onError,
  onRefresh,
  onConfirm,
  onResetAccountsAndRevenue,
}) => {
  const [notes, setNotes] = useState<Record<string, string>>({});

  const handleAction = async (pay: PaymentRecord, next: 'verified' | 'rejected') => {
    try {
      await adminVerifyPayment(pay, next, notes[pay.id] || `Marked ${next} by accounts desk`);
      await onRefresh();
      onSuccess(`Payment for ${pay.orderNumber} marked ${next}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Verification update failed.');
    }
  };

  const totalCaptured = payments.reduce((sum, p) => sum + (p.status !== 'rejected' ? p.amount : 0), 0);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#10233F]">Accounts & Payment Ledger</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Recorded transaction volume: <span className="font-mono font-semibold text-[#10233F]">{formatBDT(totalCaptured)}</span> across {payments.length} {payments.length === 1 ? 'payment entry' : 'payment entries'}
          </p>
        </div>
        {onResetAccountsAndRevenue && (
          <button
            type="button"
            onClick={() =>
              onConfirm(
                'Reset Accounts & Delete All Revenue',
                'This will permanently delete all revenue records, payment transactions, orders, customer accounts, and inquiries.',
                async () => {
                  await onResetAccountsAndRevenue();
                },
              )
            }
            className="px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-md hover:bg-red-700 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Accounts & Revenue</span>
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
          <tr>
            <th className="px-4 py-3">Order #</th>
            <th className="px-4 py-3">Method</th>
            <th className="px-4 py-3">TrxID / Reference</th>
            <th className="px-4 py-3 text-right">Amount</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Verification Note</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {payments.length === 0 ? (
            <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-xs">No payment records found.</td></tr>
          ) : (
            payments.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-[#10233F]">{p.orderNumber}</td>
                <td className="px-4 py-3 uppercase text-xs font-medium">{p.method}</td>
                <td className="px-4 py-3 font-mono text-xs">{p.transactionId || 'COD'}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{formatBDT(p.amount)}</td>
                <td className="px-4 py-3 text-xs capitalize">{p.status.replace(/_/g, ' ')}</td>
                <td className="px-4 py-3">
                  <input
                    type="text"
                    value={notes[p.id] ?? p.verificationNote ?? ''}
                    onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })}
                    placeholder="Verification note..."
                    className="w-44 px-2 py-1 text-xs border border-slate-300 rounded"
                  />
                </td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleAction(p, 'verified')}
                    className="px-2.5 py-1 text-xs font-semibold bg-emerald-700 text-white rounded hover:bg-emerald-800"
                  >
                    Verify
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(p, 'rejected')}
                    className="px-2.5 py-1 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
    </div>
  );
};
