import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { formatBDT } from '../lib/commerce';
import type { Order } from '../types/domain';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order;

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-slate-200 rounded-lg p-8">
        <div className="flex items-start gap-4 border-b border-slate-200 pb-6 mb-6">
          <div className="w-10 h-10 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#2563EB] mb-1">Order Recorded</p>
            <h1 className="font-display text-2xl font-bold text-[#10233F]">
              Order #{orderNumber || stateOrder?.orderNumber}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Thank you for ordering from GENIUS IT SOLUTIONS. Save your order number for live status tracking.
            </p>
          </div>
        </div>

        {stateOrder ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F7F9FC] border border-slate-200 rounded-md p-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Order Status</p>
                <p className="font-semibold text-[#10233F] capitalize mt-0.5">{stateOrder.orderStatus}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Payment Method</p>
                <p className="font-semibold text-[#10233F] uppercase mt-0.5">{stateOrder.paymentMethod}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Payment Verification</p>
                <p className="font-semibold text-amber-700 mt-0.5 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {stateOrder.paymentStatus === 'pending_verification'
                      ? 'Pending Verification'
                      : stateOrder.paymentStatus === 'pending_cod'
                        ? 'Cash on Delivery'
                        : stateOrder.paymentStatus}
                  </span>
                </p>
              </div>
            </div>

            {stateOrder.paymentReference && (
              <p className="text-xs text-slate-600 bg-blue-50 border border-blue-200 rounded-md p-3">
                Submitted Transaction Reference: <span className="font-mono font-semibold text-[#10233F]">{stateOrder.paymentReference}</span>. Our finance team will verify this reference before dispatch.
              </p>
            )}

            <div>
              <h2 className="font-display text-base font-bold text-[#10233F] mb-3">Items Ordered</h2>
              <ul className="divide-y divide-slate-100 text-sm border-t border-b border-slate-200">
                {stateOrder.items.map((item) => (
                  <li key={item.productId} className="py-3 flex justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#172033]">{item.name}</p>
                      <p className="text-xs font-mono text-slate-500">
                        {item.sku} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[#10233F] tabular-nums">
                      {formatBDT(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 text-sm text-right">
              <p className="text-slate-600">
                Subtotal: <span className="font-mono font-medium text-[#10233F]">{formatBDT(stateOrder.subtotal)}</span>
              </p>
              <p className="text-slate-600">
                Delivery ({stateOrder.district}): <span className="font-mono font-medium text-[#10233F]">{formatBDT(stateOrder.deliveryCharge)}</span>
              </p>
              <p className="text-base font-bold text-[#10233F]">
                Total: <span className="font-mono">{formatBDT(stateOrder.totalAmount)}</span>
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600 mb-4">
            You can check real-time fulfillment and payment verification progress using your order number and phone digits.
          </p>
        )}

        <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-slate-200">
          <Link
            to={`/track-order?order=${encodeURIComponent(orderNumber || stateOrder?.orderNumber || '')}`}
            className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB]"
          >
            Track Order Status
          </Link>
          <Link
            to="/products"
            className="px-5 py-2.5 border border-slate-300 text-sm font-semibold text-[#10233F] rounded-md hover:border-[#10233F]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};
