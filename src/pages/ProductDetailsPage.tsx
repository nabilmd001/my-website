import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatBDT, getEffectiveUnitPrice } from '../lib/commerce';

export const ProductDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, cms } = useStore();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const product = products.find((p) => p.slug === slug || p.id === slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
    setAddedFeedback(false);
  }, [slug]);

  if (!product) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#10233F] mb-3">Product Not Found</h1>
        <p className="text-sm text-slate-600 mb-6">
          The requested hardware item could not be found or has been archived.
        </p>
        <Link
          to="/products"
          className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-medium rounded-md hover:bg-[#2563EB]"
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  const effectivePrice = getEffectiveUnitPrice(product);
  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const inStock = product.stock > 0;
  const related = products
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId && p.status === 'active')
    .slice(0, 3);

  const handleAddToCart = () => {
    if (!inStock) return;
    addToCart(product, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    addToCart(product, quantity);
    navigate('/checkout');
  };

  const productLdJson = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    brand: { '@type': 'Brand', name: product.brand },
    description: product.shortDescription,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BDT',
      price: String(effectivePrice),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLdJson) }}
      />

      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-500">
        <Link to="/products" className="hover:text-[#10233F] inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Products</span>
        </Link>
        <span aria-hidden="true">/</span>
        <span>{product.categoryName}</span>
        <span aria-hidden="true">/</span>
        <span className="text-[#172033] font-medium truncate">{product.name}</span>
      </nav>

      {/* Contiguous Purchase Module */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Gallery Left */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-lg border border-slate-200 bg-[#F7F9FC] overflow-hidden">
            <ProductVisual
              src={product.images[selectedImage]}
              alt={product.name}
              categoryName={product.categoryName}
              sku={product.sku}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-16 rounded border overflow-hidden ${
                    selectedImage === i ? 'border-[#2563EB]' : 'border-slate-200'
                  }`}
                >
                  <ProductVisual src={img} alt={`${product.name} view ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Details Right */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span>{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">SKU: {product.sku}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight headline-balance mb-3">
            {product.name}
          </h1>

          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            {product.shortDescription}
          </p>

          <div className="bg-[#F7F9FC] border border-slate-200 rounded-lg p-5 mb-6">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-3xl font-bold text-[#10233F] tabular-nums">
                {formatBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="font-mono text-base text-slate-400 line-through tabular-nums">
                  {formatBDT(product.price)}
                </span>
              )}
            </div>
            <p className={`text-xs font-medium mt-2 ${inStock ? 'text-emerald-700' : 'text-red-700'}`}>
              {inStock ? `In Stock — ${product.stock} units ready for dispatch` : 'Currently Out of Stock'}
            </p>
          </div>

          {/* Quantity & Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="inline-flex items-center border border-slate-300 rounded-md bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                -
              </button>
              <span className="px-4 py-2.5 font-mono text-sm font-semibold text-[#10233F] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock}
              className={`flex-1 min-w-[160px] px-5 py-3 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                !inStock
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : addedFeedback
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#10233F] text-white hover:bg-[#2563EB]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!inStock}
              className="px-5 py-3 rounded-md text-sm font-semibold border border-[#10233F] text-[#10233F] hover:bg-[#10233F] hover:text-white transition-colors disabled:opacity-40 whitespace-nowrap"
            >
              Buy Now
            </button>
          </div>

          <div className="space-y-2.5 text-xs text-slate-600 border-t border-slate-200 pt-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <span>{product.warranty || 'Official Manufacturer Warranty Included'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <span>
                Dhaka Metro: {cms.delivery.estimatedDaysDhaka} ({formatBDT(cms.delivery.dhakaMetroFee)}) · Nationwide: {cms.delivery.estimatedDaysNationwide} · Free over {formatBDT(cms.delivery.freeDeliveryThreshold)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Technical Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
          <h2 className="font-display text-lg font-bold text-[#10233F] mb-3">
            Overview & Deployment Notes
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
          <h2 className="font-display text-lg font-bold text-[#10233F] mb-4">
            Technical Specifications
          </h2>
          <dl className="divide-y divide-slate-100 text-sm">
            {product.specs.map((spec) => (
              <div key={spec.label} className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500">{spec.label}</dt>
                <dd className="font-medium text-[#172033] text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-xl font-bold text-[#10233F] mb-6">
            Related {product.categoryName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
