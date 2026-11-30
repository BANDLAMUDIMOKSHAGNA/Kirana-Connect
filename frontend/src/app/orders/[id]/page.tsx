'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { OrderTimeline } from '../../../components/OrderTimeline';
import { OrderStatus } from '../../../types/order';
import { INITIAL_ORDERS } from '../../../services/mockData';
import { api } from '../../../services/api';
import { Phone, Bike, Printer, Store, CheckCircle, ArrowLeft, MapPin } from 'lucide-react';

export default function OrderTrackingPage() {
  const params = useParams();
  const orderId = (params?.id as string) || 'ord_1';
  
  const [order, setOrder] = useState<any>(() => {
    return INITIAL_ORDERS.find(o => o.id === orderId) || {
      id: orderId,
      shopId: 'shop-01',
      shopName: 'Sri Lakshmi Super Bazaar',
      customerName: 'Rahul Sharma',
      customerPhone: '9876543210',
      deliveryAddress: 'Flat 402, Sai Balaji Residency, Madhapur, Hyderabad',
      status: 'Order Placed',
      createdAt: new Date().toISOString(),
      items: [
        { product_name: 'Aashirvaad Shudh Chakki Atta', quantity: 2, unit_price: 240 },
        { product_name: 'Fortune Sunlite Sunflower Oil', quantity: 1, unit_price: 135 }
      ],
      subtotal: 615,
      deliveryFee: 0,
      platformFee: 5,
      total: 620,
      paymentMethod: 'Instant UPI (Kirana QR)',
      riderName: 'Naveen Kumar',
      riderPhone: '+91 99881 22334'
    };
  });

  const [status, setStatus] = useState<OrderStatus>(order.status || 'Order Placed');

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const data = await api.getOrder(orderId);
      if (data) {
        setOrder(data);
        setStatus(data.status as OrderStatus);
      }
    } catch {
      // keep fallback
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#159B65] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Orders</span>
        </Link>
        <span className="text-xs font-bold text-gray-500">
          Order Placed: {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs">
        <div>
          <span className="text-xs font-bold text-emerald-800 bg-[#EAF7F0] border border-[#159B65]/30 px-3 py-1 rounded-full">
            Active Order #{order.id}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252B29] tracking-tight mt-2">
            Live Delivery Tracking
          </h1>
          <p className="text-xs text-[#4E5B56] mt-0.5">
            Dispatched directly from <strong>{order.shopName || 'Sri Lakshmi Super Bazaar'}</strong>
          </p>
        </div>

        {/* Live Simulator Test Selector */}
        <div className="flex items-center gap-2 bg-[#F4F8F6] p-2 border border-gray-200 rounded-2xl shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">⚡ Simulation Step:</span>
          <select
            value={status}
            onChange={(e: any) => setStatus(e.target.value)}
            className="text-xs font-bold text-[#252B29] bg-white border border-gray-300 rounded-xl p-1.5 focus:outline-none cursor-pointer"
          >
            <option value="Order Placed">1. Order Placed</option>
            <option value="Shop Accepted">2. Shop Accepted</option>
            <option value="Preparing Order">3. Preparing Order</option>
            <option value="Packed / Ready">4. Packed / Ready</option>
            <option value="Out for Delivery">5. Out for Delivery</option>
            <option value="Delivered">6. Delivered</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Timeline Left Column */}
        <div className="md:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#086B49] border-b border-gray-100 pb-3 mb-2">
              Order Fulfillment Progress
            </h3>
            <OrderTimeline status={status} />
          </div>

          {/* Delivery Rider Card */}
          <div className="bg-white p-5 rounded-3xl border border-gray-200/90 shadow-xs flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF7F0] text-[#159B65] flex items-center justify-center">
                <Bike className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#252B29]">{order.riderName || 'Naveen Kumar'}</h4>
                <p className="text-xs text-[#4E5B56]">Assigned Local Delivery Partner</p>
                <span className="text-xs font-bold text-[#159B65] font-mono">{order.riderPhone || '+91 99881 22334'}</span>
              </div>
            </div>

            <button
              onClick={() => alert(`Calling delivery rider Naveen Kumar at ${order.riderPhone || '+91 99881 22334'}...`)}
              className="bg-[#EAF7F0] hover:bg-[#159B65] text-[#086B49] hover:text-white font-bold text-xs py-2 px-3.5 rounded-xl border border-[#159B65]/30 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Rider</span>
            </button>
          </div>
        </div>

        {/* Order Details Receipt Right Column */}
        <div className="md:col-span-5 bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Receipt Details</h3>
            <button
              onClick={() => window.print()}
              className="text-xs text-[#159B65] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Bill</span>
            </button>
          </div>

          <div className="text-xs text-gray-600 space-y-1">
            <p><strong>Store:</strong> {order.shopName || 'Sri Lakshmi Super Bazaar'}</p>
            <p><strong>Customer:</strong> {order.customerName || 'Rahul Sharma'}</p>
            <p className="text-gray-500 flex items-start gap-1 pt-1">
              <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
              <span>{order.deliveryAddress || 'Flat 402, Sai Balaji Residency, Madhapur, Hyderabad'}</span>
            </p>
          </div>

          <div className="pt-2 border-t border-gray-100">
            <div className="text-xs font-bold text-gray-500 mb-2">Ordered Items:</div>
            <div className="space-y-1.5 text-xs">
              {(order.items || []).map((it: any, idx: number) => (
                <div key={idx} className="flex justify-between">
                  <span className="text-[#252B29]">
                    {it.quantity}x {it.product_name || it.name}
                  </span>
                  <span className="font-semibold text-gray-900">
                    ₹{((it.unit_price || it.price || 0) * it.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 text-xs space-y-1.5 text-[#4E5B56]">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold text-[#252B29]">₹{order.subtotal || order.total}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span className="text-emerald-700 font-bold">
                {order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee || 0}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Convenience Fee:</span>
              <span>₹{order.platformFee || 5}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#252B29] pt-2 border-t border-gray-100">
              <span>Total Paid:</span>
              <span className="text-[#159B65] text-base font-black">₹{order.total}</span>
            </div>
            <div className="text-[11px] text-gray-400 pt-1">
              Paid via: <strong>{order.paymentMethod || 'Instant UPI (Kirana QR)'}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
