import React from 'react';
import { OrderStatus } from '../types/order';
import { Check, Clock, Store, Package, CheckCircle2, Bike, Home } from 'lucide-react';

interface OrderTimelineProps {
  status: OrderStatus;
}

const STEPS: { status: OrderStatus | string; title: string; desc: string; icon: any }[] = [
  { status: 'Order Placed', title: 'Order Placed', desc: 'Received by store system', icon: Clock },
  { status: 'Shop Accepted', title: 'Order Accepted', desc: 'Storekeeper confirmed items & stock', icon: Store },
  { status: 'Preparing Order', title: 'Preparing / Packing', desc: 'Hand-picking fresh neighbourhood staples', icon: Package },
  { status: 'Packed / Ready', title: 'Ready for Dispatch', desc: 'Sealed & bagged at store counter', icon: CheckCircle2 },
  { status: 'Out for Delivery', title: 'Out for Delivery', desc: 'Rider on the lane (10 mins)', icon: Bike },
  { status: 'Delivered', title: 'Delivered', desc: 'Delivered to your door', icon: Home },
];

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ status }) => {
  let safeIdx = STEPS.findIndex(s => s.status === status);
  if (safeIdx < 0) {
    if (status === 'Preparing Order' || status === 'Shop Accepted') safeIdx = 1;
    else if (status === 'Packed / Ready') safeIdx = 3;
    else if (status === 'Out for Delivery') safeIdx = 4;
    else if (status === 'Delivered') safeIdx = 5;
    else safeIdx = 0;
  }

  return (
    <div className="py-4">
      <div className="relative border-l-2 border-[#159B65]/20 ml-4 space-y-7">
        {STEPS.map((step, idx) => {
          const isDone = idx < safeIdx;
          const isCurrent = idx === safeIdx;
          const Icon = step.icon;

          return (
            <div key={step.title} className="relative pl-6">
              {/* Marker Circle */}
              <div
                className={`absolute -left-[17px] top-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-xs transition-all ${
                  isDone
                    ? 'bg-[#159B65] text-white'
                    : isCurrent
                    ? 'bg-[#FF7A00] text-white ring-4 ring-[#FF7A00]/20 animate-pulse'
                    : 'bg-gray-100 text-gray-400 border border-gray-200'
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-[#252B29]">{step.title}</h4>
                  {isCurrent && (
                    <span className="text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                      Live Step
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#4E5B56] mt-0.5">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
