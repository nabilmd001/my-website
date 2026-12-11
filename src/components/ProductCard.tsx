import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatBDT, getEffectiveUnitPrice } from '../lib/commerce';
import type { Product } from '../types/domain';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const effectivePrice = getEffectiveUnitPrice(product);
  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const inStock = product.stock > 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addToCart(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <Link
        to={`/products/${product.slug}`}
        className="block aspect-[4/3] bg-[#F7F9FC] border-b border-slate-200 overflow-hidden"
      >
        <ProductVisual
          src={product.images[0]}
          alt={product.name}
          categoryName={product.categoryName}
          sku={product.sku}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
          <span>{product.brand || 'Enterprise'}</span>
          <span aria-hidden="true">·</span>
          <span>{product.categoryName}</span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="font-display text-base font-semibold text-[#172033] hover:text-[#2563EB] transition-colors line-clamp-2 mb-2"
        >
          {product.name}
        </Link>

        <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">
          {product.shortDescription}
        </p>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-semibold text-[#10233F] tabular-nums">
                {formatBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                  {formatBDT(product.price)}
                </span>
              )}
            </div>
            <p className={`text-xs mt-0.5 ${inStock ? 'text-emerald-700' : 'text-red-700'}`}>
              {inStock ? `In Stock (${product.stock})` : 'Out of Stock'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!inStock}
            aria-label={`Add ${product.name} to cart`}
            className={`px-3.5 py-2 rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              !inStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : added
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#10233F] text-white hover:bg-[#2563EB]'
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
