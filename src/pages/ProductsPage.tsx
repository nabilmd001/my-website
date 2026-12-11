import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { getEffectiveUnitPrice } from '../lib/commerce';

export const ProductsPage: React.FC = () => {
  const { categories, products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (p.status !== 'active') return false;
      if (selectedCategory !== 'all') {
        const matchedCat = categories.find((c) => c.slug === selectedCategory || c.id === selectedCategory);
        if (matchedCat) {
          if (p.categoryId !== matchedCat.id && p.categoryName.toLowerCase() !== matchedCat.name.toLowerCase()) {
            return false;
          }
        }
      }
      if (stockFilter === 'in_stock' && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.brand} ${p.categoryName} ${p.shortDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => getEffectiveUnitPrice(a) - getEffectiveUnitPrice(b));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => getEffectiveUnitPrice(b) - getEffectiveUnitPrice(a));
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, categories, selectedCategory, searchQuery, stockFilter, sortBy]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-slate-200 pb-6 mb-8">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Bangladesh Corporate Storefront</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
          Enterprise IT & Networking Products
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Genuine routers, managed PoE+ switches, Wi-Fi 6 access points, IP CCTV systems, VoIP phones, and UPS backup hardware with BDT pricing and official warranty.
        </p>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label htmlFor="catalog-search" className="sr-only">Search catalog</label>
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by model name, brand, or SKU..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Stock availability filter"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as 'all' | 'in_stock')}
              className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-[#172033]"
            >
              <option value="all">All Stock Status</option>
              <option value="in_stock">In Stock Only</option>
            </select>

            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
              className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-[#172033]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High (BDT)</option>
              <option value="price_desc">Price: High to Low (BDT)</option>
            </select>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#10233F] text-white'
                : 'bg-[#F7F9FC] text-slate-600 hover:text-[#10233F]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.slug
                  ? 'bg-[#10233F] text-white'
                  : 'bg-[#F7F9FC] text-slate-600 hover:text-[#10233F]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <p className="text-xs text-slate-500 mb-5 tabular-nums">
        Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
      </p>

      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-[#10233F] mb-2">
            No matching hardware found
          </h2>
          <p className="text-sm text-slate-600 mb-5">
            Try clearing your search filter or browsing all enterprise categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStockFilter('all');
              handleCategoryChange('all');
            }}
            className="px-4 py-2 text-sm font-medium bg-[#10233F] text-white rounded-md hover:bg-[#2563EB]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
