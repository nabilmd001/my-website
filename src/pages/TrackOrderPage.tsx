import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatBDT } from '../lib/commerce';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '../types/domain';

const STATUS_STEPS: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export const TrackOrderPage: React.FC = () => {
  const { lookupOrderStatus } = useStore();
  const [searchParams] = useSearchParams();

  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phoneLast4, setPhoneLast4] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{
    orderNumber: string;
    district: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    orderStatus: OrderStatus;
    totalAmount: number;
    createdAt: string;
    updatedAt: string;
  } | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResult(null);

    if (!orderNumber.trim() || phoneLast4.replace(/\D/g, '').length !== 4) {
      setErrorMsg('Enter your Order Number and the last 4 digits of your billing phone number.');
      return;
    }

    setLoading(true);
    try {
      const found = await lookupOrderStatus(orderNumber, phoneLast4);
      if (!found) {
        setErrorMsg('No matching order was found. Please check your Order Number.');
      } else {
        setResult(found);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to look up order.');
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = result ? STATUS_STEPS.indexOf(result.orderStatus) : -1;

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-5 mb-8">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Fulfillment Lookup</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
          Track Your Order
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Enter your GENIUS IT SOLUTIONS order number and the last 4 digits of your phone number to verify shipment and payment progress.
        </p>
      </div>

      <form onSubmit={handleTrack} className="bg-white border border-slate-200 rounded-lg p-6 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-6">
            <label htmlFor="track-num" className="block text-xs font-medium text-slate-700 mb-1">
              Order Number *
            </label>
            <input
              id="track-num"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="GIT-20261210-1042"
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="track-phone4" className="block text-xs font-medium text-slate-700 mb-1">
              Last 4 Phone Digits *
            </label>
            <input
              id="track-phone4"
              type="text"
              maxLength={4}
              required
              value={phoneLast4}
              onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4820"
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] inline-flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{loading ? 'Checking...' : 'Track Order'}</span>
            </button>
          </div>
        </div>
        {errorMsg && (
          <p role="alert" className="text-xs text-red-700 mt-3">
            {errorMsg}
          </p>
        )}
      </form>

      {result && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs text-slate-500">Order Reference</p>
              <h2 className="font-mono text-xl font-bold text-[#10233F]">{result.orderNumber}</h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Order Total</p>
              <p className="font-mono text-lg font-bold text-[#10233F] tabular-nums">
                {formatBDT(result.totalAmount)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Destination District</p>
              <p className="font-semibold text-[#172033]">{result.district}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Payment Method</p>
              <p className="font-semibold text-[#172033] uppercase">{result.paymentMethod}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Payment Status</p>
              <p className="font-semibold text-[#172033] capitalize">
                {result.paymentStatus.replace(/_/g, ' ')}
              </p>
            </div>
          </div>

          {result.orderStatus === 'cancelled' ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
              This order has been cancelled.
            </div>
          ) : (
            <div className="pt-2">
              <p className="text-xs font-semibold text-slate-500 mb-3">Fulfillment Stage</p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {STATUS_STEPS.map((step, idx) => {
                  const completed = idx <= activeIdx;
                  return (
                    <div
                      key={step}
                      className={`p-3 rounded-md border text-xs ${
                        completed
                          ? 'bg-[#10233F] border-[#10233F] text-white'
                          : 'bg-[#F7F9FC] border-slate-200 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold capitalize">
                        {completed && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                        <span>{step}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
