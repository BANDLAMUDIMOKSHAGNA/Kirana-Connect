'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, ArrowRight, Store, Calendar, CheckCircle2, Clock, Truck, ChevronRight } from 'lucide-react';
import { Order } from '../../types/order';
import { INITIAL_ORDERS } from '../../services/mockData';

export default function OrdersIndexPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Load customer orders from localStorage + initial mock
    try {
      const stored = localStorage.getItem('kirana_customer_orders');
      if (stored) {
        const parsed = JSON.parse(stored);
        setOrders([...parsed, ...INITIAL_ORDERS]);
      } else {
        setOrders(INITIAL_ORDERS);
      }
    } catch {
      setOrders(INITIAL_ORDERS);
    }
  }, []);

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Delivered
          </span>
        );
      case 'Out for Delivery':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
            <Truck className="w-3.5 h-3.5 text-blue-600" /> Out for Delivery
          </span>
        );
      case 'Preparing Order':
      case 'Shop Accepted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600" /> {status}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-700 border border-stone-300">
            <Package className="w-3.5 h-3.5 text-stone-500" /> {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
            My Orders
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Track live deliveries and review your neighborhood grocery orders.
          </p>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 shadow-sm">
            <Package className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-stone-800">No orders placed yet</h3>
            <p className="text-sm text-stone-500 mt-1 mb-6">
              Select a nearby Kirana store and start your first grocery order!
            </p>
            <Link
              href="/shops"
              className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2.5 rounded-xl shadow-sm transition-all"
            >
              <span>Explore Kirana Shops</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block bg-white rounded-2xl p-5 border border-stone-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-stone-900 text-base">
                        #{order.id}
                      </span>
                      {getStatusBadge(order.status)}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-500 mt-1">
                      <Store className="w-3.5 h-3.5 text-emerald-700" />
                      <span className="font-semibold text-stone-700">{order.shopName}</span>
                      <span>•</span>
                      <Calendar className="w-3.5 h-3.5 text-stone-400" />
                      <span>{new Date(order.orderTime || Date.now()).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-lg font-extrabold text-stone-900">
                      ₹{order.totalAmount}
                    </div>
                    <div className="text-xs text-stone-500">
                      {order.items.length} item{order.items.length > 1 ? 's' : ''} • {order.paymentMethod}
                    </div>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-between text-xs font-semibold text-emerald-800 group-hover:text-emerald-900">
                  <span>Track live status & view details</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
