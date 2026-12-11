import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { BANGLADESH_DISTRICTS, calculateDeliveryCharge, formatBDT } from '../lib/commerce';

export const CartPage: React.FC = () => {
  const { items, subtotal, updateQuantity, removeFromCart } = useCart();
  const { cms } = useStore();
  const navigate = useNavigate();
  const [previewDistrict, setPreviewDistrict] = useState('Dhaka');

  const deliveryCharge = calculateDeliveryCharge(previewDistrict, subtotal, cms.delivery);
  const estimatedTotal = subtotal + deliveryCharge;

  if (items.length === 0) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-lg p-10">
          <h1 className="font-display text-2xl font-bold text-[#10233F] mb-2">
            Your Shopping Cart is Empty
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Browse our enterprise routers, switches, CCTV surveillance cameras, and accessories to start an order.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB]"
          >
            <span>Explore Hardware Catalog</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-slate-200 pb-5 mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review hardware quantities and estimated Bangladesh delivery charges before checkout.
          </p>
        </div>
        <Link to="/products" className="text-sm font-medium text-[#2563EB] hover:text-[#10233F]">
          Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Line Items */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {items.map((item) => (
            <div key={item.productId} className="p-5 flex flex-col sm:flex-row sm:items-center gap-5">
              <Link
                to={`/products/${item.slug}`}
                className="w-24 h-20 rounded border border-slate-200 bg-[#F7F9FC] overflow-hidden shrink-0"
              >
                <ProductVisual src={item.image} alt={item.name} sku={item.sku} />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.slug}`}
                  className="font-display text-base font-semibold text-[#10233F] hover:text-[#2563EB] line-clamp-1"
                >
                  {item.name}
                </Link>
                <p className="text-xs font-mono text-slate-500 mt-0.5">
                  SKU: {item.sku} · Unit: {formatBDT(item.unitPrice)}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="inline-flex items-center border border-slate-300 rounded-md">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="px-3 py-1.5 font-mono text-sm font-semibold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>

                <div className="w-28 text-right font-mono text-sm font-semibold text-[#10233F] tabular-nums">
                  {formatBDT(item.unitPrice * item.quantity)}
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  aria-label={`Remove ${item.name} from cart`}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Panel */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="font-display text-lg font-bold text-[#10233F] mb-4">Order Summary</h2>

          <div className="mb-4">
            <label htmlFor="cart-district" className="block text-xs font-medium text-slate-600 mb-1.5">
              Estimate Delivery by District
            </label>
            <select
              id="cart-district"
              value={previewDistrict}
              onChange={(e) => setPreviewDistrict(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <dl className="space-y-3 text-sm border-t border-slate-200 pt-4">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-mono font-semibold text-[#10233F] tabular-nums">{formatBDT(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Delivery ({previewDistrict})</dt>
              <dd className="font-mono font-medium text-[#10233F] tabular-nums">
                {deliveryCharge === 0 ? 'Free' : formatBDT(deliveryCharge)}
              </dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-[#10233F]">
              <dt>Estimated Total</dt>
              <dd className="font-mono tabular-nums">{formatBDT(estimatedTotal)}</dd>
            </div>
          </dl>

          {subtotal < cms.delivery.freeDeliveryThreshold && (
            <p className="text-xs text-slate-500 mt-3">
              Add {formatBDT(cms.delivery.freeDeliveryThreshold - subtotal)} more for complimentary nationwide delivery.
            </p>
          )}

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full mt-6 px-5 py-3 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] transition-colors inline-flex items-center justify-center gap-2"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </div>
  );
};
