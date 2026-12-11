import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import {
  BANGLADESH_DISTRICTS,
  calculateDeliveryCharge,
  formatBDT,
  validateCheckoutInput,
} from '../lib/commerce';
import type { PaymentMethod } from '../types/domain';

export const CheckoutPage: React.FC = () => {
  const { items, subtotal, clearCart } = useCart();
  const { user, userProfile, addresses } = useAuth();
  const { cms, placeOrder } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(userProfile?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(userProfile?.email || user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [district, setDistrict] = useState(userProfile?.defaultDistrict || 'Dhaka');
  const [deliveryAddress, setDeliveryAddress] = useState(userProfile?.defaultAddress || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [paymentReference, setPaymentReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      setCustomerName((prev) => prev || userProfile.displayName);
      setCustomerEmail((prev) => prev || userProfile.email);
      setCustomerPhone((prev) => prev || userProfile.phone);
      if (userProfile.defaultDistrict) setDistrict(userProfile.defaultDistrict);
      if (userProfile.defaultAddress) setDeliveryAddress((prev) => prev || userProfile.defaultAddress);
    }
  }, [userProfile]);

  const deliveryCharge = calculateDeliveryCharge(district, subtotal, cms.delivery);
  const totalAmount = subtotal + deliveryCharge;

  if (items.length === 0) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-lg p-10">
          <h1 className="font-display text-2xl font-bold text-[#10233F] mb-2">
            No Items to Checkout
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Your cart is currently empty. Add hardware products before checking out.
          </p>
          <Link
            to="/products"
            className="inline-block px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const handleApplySavedAddress = (addrId: string) => {
    const found = addresses.find((a) => a.id === addrId);
    if (!found) return;
    setCustomerName(found.recipientName);
    setCustomerPhone(found.phone);
    setDistrict(found.district);
    setDeliveryAddress(found.streetAddress);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validationError = validateCheckoutInput({
      customerName,
      customerEmail,
      customerPhone,
      district,
      deliveryAddress,
      paymentMethod,
      paymentReference,
    });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName,
        customerEmail,
        customerPhone,
        district,
        deliveryAddress,
        notes,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        paymentMethod,
        paymentReference: paymentMethod === 'cod' ? undefined : paymentReference.trim(),
      });
      clearCart();
      navigate(`/order-confirmation/${order.orderNumber}`, { state: { order } });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to place order. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-slate-200 pb-5 mb-8">
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">Checkout</h1>
        <p className="text-sm text-slate-600 mt-1">
          Complete delivery information and select Cash on Delivery, bKash, or Nagad.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Address Quick Picker */}
          {addresses.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <label htmlFor="saved-addr" className="block text-xs font-semibold text-[#10233F] mb-2">
                Use Saved Address
              </label>
              <select
                id="saved-addr"
                defaultValue=""
                onChange={(e) => handleApplySavedAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
              >
                <option value="" disabled>Select a saved shipping address...</option>
                {addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label} — {a.streetAddress}, {a.district}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Customer & Shipping Fields */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#10233F]">
              Delivery Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Customer / Recipient Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Tariqul Islam"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-xs font-medium text-slate-700 mb-1">
                  Phone Number (Bangladesh) *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="procurement@company.com.bd"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label htmlFor="chk-district" className="block text-xs font-medium text-slate-700 mb-1">
                  District *
                </label>
                <select
                  id="chk-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#2563EB]"
                >
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="chk-address" className="block text-xs font-medium text-slate-700 mb-1">
                Full Delivery Address *
              </label>
              <textarea
                id="chk-address"
                required
                rows={2}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House, Road, Block / Sector, Area"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label htmlFor="chk-notes" className="block text-xs font-medium text-slate-700 mb-1">
                Order / Invoice Notes (Optional)
              </label>
              <input
                id="chk-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Company BIN for VAT invoice, floor instructions, etc."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#10233F]">
              Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {cms.paymentInstructions.codEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3.5 text-left rounded-md border transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#2563EB] bg-blue-50/50 text-[#10233F]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold">Cash on Delivery</p>
                  <p className="text-xs text-slate-500 mt-0.5">Pay upon inspection</p>
                </button>
              )}

              {cms.paymentInstructions.bkashEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bkash')}
                  className={`p-3.5 text-left rounded-md border transition-colors ${
                    paymentMethod === 'bkash'
                      ? 'border-[#2563EB] bg-blue-50/50 text-[#10233F]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold">bKash</p>
                  <p className="text-xs text-slate-500 mt-0.5">Manual TrxID verification</p>
                </button>
              )}

              {cms.paymentInstructions.nagadEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('nagad')}
                  className={`p-3.5 text-left rounded-md border transition-colors ${
                    paymentMethod === 'nagad'
                      ? 'border-[#2563EB] bg-blue-50/50 text-[#10233F]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold">Nagad</p>
                  <p className="text-xs text-slate-500 mt-0.5">Manual TrxID verification</p>
                </button>
              )}
            </div>

            {(paymentMethod === 'bkash' || paymentMethod === 'nagad') && (
              <div className="bg-[#F7F9FC] border border-slate-200 rounded-md p-4 space-y-3">
                <p className="text-xs font-semibold text-[#10233F]">
                  {paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Merchant Number:{' '}
                  <span className="font-mono text-[#2563EB]">
                    {paymentMethod === 'bkash'
                      ? cms.paymentInstructions.bkashMerchantNumber
                      : cms.paymentInstructions.nagadMerchantNumber}
                  </span>
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {paymentMethod === 'bkash'
                    ? cms.paymentInstructions.bkashInstructions
                    : cms.paymentInstructions.nagadInstructions}
                </p>
                <div>
                  <label htmlFor="chk-trx" className="block text-xs font-medium text-slate-700 mb-1">
                    {paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Transaction ID (TrxID) *
                  </label>
                  <input
                    id="chk-trx"
                    type="text"
                    required
                    aria-invalid={Boolean(errorMsg && errorMsg.includes('TrxID'))}
                    value={paymentReference}
                    onChange={(e) => {
                      setPaymentReference(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="e.g. 9G7H2K4M1P"
                    className={`w-full px-3.5 py-2 text-sm font-mono bg-white border rounded-md focus:outline-none focus:border-[#2563EB] ${
                      errorMsg && errorMsg.includes('TrxID') ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errorMsg && errorMsg.includes('TrxID') && (
                    <p className="text-xs text-red-700 mt-1.5">{errorMsg}</p>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Note: Manual mobile payments remain in Pending Verification until confirmed by our accounts team.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Order Totals & Submit */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#10233F]">Order Summary</h2>

          <ul className="divide-y divide-slate-100 text-sm">
            {items.map((item) => (
              <li key={item.productId} className="py-3 flex justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-[#172033] truncate">{item.name}</p>
                  <p className="text-xs font-mono text-slate-500">
                    Qty {item.quantity} × {formatBDT(item.unitPrice)}
                  </p>
                </div>
                <span className="font-mono font-semibold text-[#10233F] tabular-nums shrink-0">
                  {formatBDT(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 text-sm border-t border-slate-200 pt-4">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-mono font-semibold text-[#10233F] tabular-nums">{formatBDT(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Delivery Charge ({district})</dt>
              <dd className="font-mono font-medium text-[#10233F] tabular-nums">
                {deliveryCharge === 0 ? 'Free' : formatBDT(deliveryCharge)}
              </dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-[#10233F]">
              <dt>Total Payable</dt>
              <dd className="font-mono tabular-nums">{formatBDT(totalAmount)}</dd>
            </div>
          </dl>

          {errorMsg && (
            <div role="alert" className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] transition-colors disabled:opacity-50"
          >
            {submitting ? 'Confirming Order...' : `Confirm Order (${formatBDT(totalAmount)})`}
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
            <span>Prices and stock availability are verified at order submission.</span>
          </div>
        </aside>
      </form>
    </div>
  );
};
