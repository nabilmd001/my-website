import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CategoriesPage: React.FC = () => {
  const { categories, products } = useStore();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-8">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Catalog Directory</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
          Product Categories
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Explore authentic IT networking, CCTV surveillance, IP telephony, storage, and power infrastructure hardware organized by category.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat, idx) => {
          const count = products.filter(
            (p) => p.status === 'active' && (p.categoryId === cat.id || p.categoryName === cat.name),
          ).length;

          return (
            <Link
              key={cat.id}
              to={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="group bg-white border border-slate-200 rounded-lg p-6 hover:border-[#2563EB] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-3">
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                  <span>{count} {count === 1 ? 'item' : 'items'}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#10233F] group-hover:text-[#2563EB] mb-2">
                  {cat.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{cat.description}</p>
              </div>
              <span className="mt-5 text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1">
                <span>View {cat.name}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
