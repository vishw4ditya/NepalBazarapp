import React from 'react';
import { Check } from 'lucide-react';

const STAGES = [
  { label: 'Order placed', detail: 'We received your order' },
  { label: 'Payment confirmed', detail: 'Transaction verified securely' },
  { label: 'Order processed', detail: 'Preparing items at fulfillment center' },
  { label: 'Packed', detail: 'Quality checked and sealed' },
  { label: 'Shipped', detail: 'Handed over to courier partner' },
  { label: 'In transit', detail: 'Moving through regional sorting hub' },
  { label: 'Out for delivery', detail: 'With your local delivery courier' },
  { label: 'Delivered', detail: 'Package delivered to your address' },
];

export default function TrackingTimeline({ currentStage = 0, isCancelled = false }) {
  if (isCancelled) {
    return (
      <div className="bg-rose-50 border border-rose-200/80 rounded-2xl p-4 text-center">
        <p className="text-sm font-bold text-rose-800">Order Cancelled</p>
        <p className="text-xs text-rose-600 mt-1">
          This order was cancelled and any applicable refund has been initiated.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {STAGES.map((stage, idx) => {
        const isDone = idx < currentStage;
        const isCurrent = idx === currentStage;
        const isLast = idx === STAGES.length - 1;

        return (
          <div key={stage.label} className="flex gap-3.5">
            <div className="flex flex-col items-center">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                  isDone
                    ? 'bg-[#18181B] text-white'
                    : isCurrent
                    ? 'bg-[#C2593F] text-white ring-4 ring-[#C2593F]/20'
                    : 'bg-[#F4F2ED] border border-[#D4D0C7] text-transparent'
                }`}
              >
                {isDone ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : isCurrent ? (
                  <span className="w-2 h-2 rounded-full bg-white" />
                ) : null}
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 h-8 my-0.5 ${
                    isDone ? 'bg-[#18181B]' : 'bg-[#E4E4E7]'
                  }`}
                />
              )}
            </div>
            <div className="pb-4 -mt-0.5">
              <p
                className={`text-xs font-bold ${
                  isCurrent
                    ? 'text-[#C2593F]'
                    : isDone
                    ? 'text-[#18181B]'
                    : 'text-[#A1A1AA]'
                }`}
              >
                {stage.label}
              </p>
              <p
                className={`text-[11px] mt-0.5 ${
                  isDone || isCurrent ? 'text-[#71717A]' : 'text-[#D4D4D8]'
                }`}
              >
                {stage.detail}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
