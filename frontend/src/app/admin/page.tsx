'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../services/api';
import { SHOPS, INITIAL_ORDERS, CATEGORIES } from '../../services/mockData';
import MasterCatalogueSection from '../../components/admin/MasterCatalogueSection';
import VoiceAgentAdminSection from '../../components/admin/VoiceAgentAdminSection';
import {
  ShieldAlert,
  Store,
  Users,
  UserCheck,
  Package,
  ShoppingBag,
  FolderTree,
  AlertCircle,
  BarChart3,
  Sliders,
  LogOut,
  CheckCircle2,
  XCircle,
  PauseCircle,
  PlayCircle,
  Search,
  Filter,
  Check,
  X,
  Phone,
  MapPin,
  TrendingUp,
  DollarSign,
  Mic
} from 'lucide-react';

type AdminTab =
  | 'overview'
  | 'shops'
  | 'shopkeepers'
  | 'customers'
  | 'products'
  | 'orders'
  | 'categories'
  | 'complaints'
  | 'reports'
  | 'voice_agent'
  | 'settings';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Platform Metrics
  const [metrics, setMetrics] = useState({
    total_shops: 3,
    approved_shops: 2,
    pending_shops: 1,
    total_customers: 210,
    total_products: 48,
    total_orders: 128,
    platform_gmv: 48950
  });

  // Shops State
  const [shops, setShops] = useState<any[]>([
    {
      id: 'shop_1',
      name: 'Sri Lakshmi Super Bazaar',
      owner_name: 'K. Venkatesh Rao',
      phone: '9848012345',
      address: 'Shop #12, Pillar 1042, Madhapur, Hyderabad',
      city: 'Hyderabad',
      category: 'Super Bazaar',
      status: 'approved',
      rating: 4.8,
      orders_count: 142
    },
    {
      id: 'shop_2',
      name: 'Balaji Kirana & General Store',
      owner_name: 'Ramesh Balaji',
      phone: '9440156789',
      address: 'Shop #4, Near Metro Pillar 1050, Madhapur, Hyderabad',
      city: 'Hyderabad',
      category: 'Grocery & General Store',
      status: 'pending',
      rating: 4.6,
      orders_count: 0
    },
    {
      id: 'shop_3',
      name: 'Annapurna Daily Provisions',
      owner_name: 'S. Ramanathan',
      phone: '9989012345',
      address: 'Plot 45, Kavuri Hills, Hyderabad',
      city: 'Hyderabad',
      category: 'Organic & Staples',
      status: 'approved',
      rating: 4.9,
      orders_count: 64
    }
  ]);

  // Shopkeepers State
  const [shopkeepers, setShopkeepers] = useState<any[]>([
    {
      id: 'usr_shop_1',
      name: 'K. Venkatesh Rao',
      email: 'venkat@srilakshmi.in',
      phone: '9848012345',
      shop_name: 'Sri Lakshmi Super Bazaar',
      status: 'approved',
      joined_date: '10 Jan 2024'
    },
    {
      id: 'usr_shop_2',
      name: 'Ramesh Balaji',
      email: 'ramesh@balaji.in',
      phone: '9440156789',
      shop_name: 'Balaji Kirana & General Store',
      status: 'pending',
      joined_date: '12 Nov 2026'
    },
    {
      id: 'usr_shop_3',
      name: 'S. Ramanathan',
      email: 'raman@annapurna.in',
      phone: '9989012345',
      shop_name: 'Annapurna Daily Provisions',
      status: 'approved',
      joined_date: '15 Mar 2024'
    }
  ]);

  // Customers State
  const [customers, setCustomers] = useState<any[]>([
    {
      id: 'usr_cust_1',
      name: 'Rahul Sharma',
      email: 'rahul@gmail.com',
      phone: '9876543210',
      address: 'Flat 402, Sai Balaji Residency, Madhapur, Hyderabad',
      orders_placed: 12,
      total_spent: 4250,
      status: 'Active'
    },
    {
      id: 'usr_cust_2',
      name: 'Ananya Reddy',
      email: 'ananya.reddy@gmail.com',
      phone: '9123456780',
      address: 'Villa 14, Silicon Valley, Madhapur, Hyderabad',
      orders_placed: 8,
      total_spent: 2890,
      status: 'Active'
    },
    {
      id: 'usr_cust_3',
      name: 'Suresh Kumar',
      email: 'suresh.k@outlook.com',
      phone: '9440123987',
      address: 'H-No 3-45/1, Ayyappa Society, Hyderabad',
      orders_placed: 5,
      total_spent: 1980,
      status: 'Active'
    }
  ]);

  // Master Orders
  const [orders, setOrders] = useState<any[]>(INITIAL_ORDERS);
  const [orderFilter, setOrderFilter] = useState('All');

  // Master Products
  const [masterProducts, setMasterProducts] = useState<any[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');

  // Complaints Desk
  const [complaints, setComplaints] = useState<any[]>([
    {
      id: 'CMP-101',
      type: 'Customer Complaint',
      raised_by: 'Rahul Sharma (9876543210)',
      target: 'Sri Lakshmi Super Bazaar',
      order_id: 'ord_1',
      issue: 'Delay in delivery by 15 minutes due to heavy rain in Madhapur.',
      status: 'Resolved',
      resolution: 'Store contacted customer; delivery fee waived for next order.'
    },
    {
      id: 'CMP-102',
      type: 'Shopkeeper Request',
      raised_by: 'Balaji Kirana (Ramesh Balaji)',
      target: 'Platform Support',
      order_id: 'N/A',
      issue: 'Shop registration submitted; awaiting physical KYC address verification.',
      status: 'In Progress',
      resolution: 'Assigned to field executive for on-site visit today.'
    }
  ]);

  // Load backend data
  useEffect(() => {
    loadData();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab') as AdminTab;
      if (tabParam && ['overview', 'shops', 'shopkeepers', 'customers', 'products', 'orders', 'categories', 'complaints', 'reports', 'voice_agent', 'settings'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  const loadData = async () => {
    try {
      const m = await api.getAdminMetrics();
      if (m) setMetrics(m);

      const s = await api.getAdminShops();
      if (s && s.length > 0) setShops(s);

      const o = await api.getAllOrders();
      if (o && o.length > 0) setOrders(o);

      const u = await api.getAdminUsers();
      if (u && u.length > 0) {
        const sks = u.filter((usr: any) => usr.role === 'shopkeeper').map((usr: any) => ({
          ...usr,
          shop_name: usr.shop_id || 'Registered Store',
          status: usr.status || 'Active',
          joined_date: usr.created_at ? new Date(usr.created_at).toLocaleDateString('en-IN') : 'Recent'
        }));
        const custs = u.filter((usr: any) => usr.role === 'customer').map((usr: any) => ({
          ...usr,
          orders_placed: 0,
          total_spent: 0,
          status: usr.status || 'Active'
        }));
        if (sks.length > 0) setShopkeepers(sks);
        if (custs.length > 0) setCustomers(custs);
      }

      const prods = await api.getProductsByShop('shop_1');
      if (prods && prods.length > 0) setMasterProducts(prods);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    }
  };

  // Shop Approval Actions: Approve, Reject, Suspend, Reactivate
  const handleUpdateShopStatus = async (shopId: string, newStatus: string) => {
    try {
      await api.updateAdminShopStatus(shopId, newStatus);
      setShops(prev =>
        prev.map(s => (s.id === shopId ? { ...s, status: newStatus } : s))
      );
      setShopkeepers(prev =>
        prev.map(k => (k.shop_name?.includes(shopId) || k.id === `usr_${shopId}` ? { ...k, status: newStatus } : k))
      );
      // recalculate pending & approved
      const updatedShops = shops.map(s => (s.id === shopId ? { ...s, status: newStatus } : s));
      setMetrics(prev => ({
        ...prev,
        approved_shops: updatedShops.filter(s => s.status === 'approved').length,
        pending_shops: updatedShops.filter(s => s.status === 'pending').length
      }));
    } catch {
      setShops(prev =>
        prev.map(s => (s.id === shopId ? { ...s, status: newStatus } : s))
      );
    }
  };

  const handleResolveComplaint = async (complaintId: string) => {
    const resolution = prompt('Enter resolution remarks for this complaint:', 'Issue resolved and settled with customer/store.');
    if (!resolution) return;
    try {
      await api.resolveComplaint(complaintId, resolution);
    } catch {
      // fallback UI update
    }
    setComplaints(prev =>
      prev.map(c => (c.id === complaintId ? { ...c, status: 'Resolved', resolution } : c))
    );
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('kc_admin_token');
      localStorage.removeItem('kc_admin_user');
    }
    router.push('/admin/login');
  };

  const filteredMasterProducts = masterProducts.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(productSearch.toLowerCase());
    const matchCat = productCategoryFilter === 'All' || p.category === productCategoryFilter;
    return matchSearch && matchCat;
  });

  const navigation = [
    { key: 'overview', label: 'Overview', icon: ShieldAlert },
    { key: 'shops', label: 'Shop Management', icon: Store, badge: metrics.pending_shops },
    { key: 'shopkeepers', label: 'Shopkeeper Directory', icon: UserCheck },
    { key: 'customers', label: 'Customer Management', icon: Users },
    { key: 'products', label: 'Master Catalogue', icon: Package },
    { key: 'orders', label: 'Order Feed', icon: ShoppingBag, count: orders.length },
    { key: 'categories', label: 'Categories Taxonomy', icon: FolderTree },
    { key: 'complaints', label: 'Complaints Desk', icon: AlertCircle, badge: complaints.filter(c => c.status !== 'Resolved').length },
    { key: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { key: 'voice_agent', label: 'AI Voice Intelligence', icon: Mic, count: 781 },
    { key: 'settings', label: 'Platform Settings', icon: Sliders },
  ];

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex">
      {/* SIDEBAR (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-[#1E293B] border-r border-slate-700/60 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {/* Brand */}
        <div className="p-5 border-b border-slate-700/60 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 relative rounded-xl overflow-hidden border border-emerald-500/30 bg-white p-0.5">
              <Image src="/images/kirana-logo.jpg" alt="Logo" fill className="object-contain" />
            </div>
            <div>
              <div className="text-base font-bold text-white leading-tight">
                Kirana<span className="text-[#FF7A00]">Connect</span>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                Governance Console
              </span>
            </div>
          </Link>
        </div>

        {/* Admin Superuser Badge */}
        <div className="m-3 p-3 bg-slate-800/80 border border-slate-700 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-emerald-400">Platform Administrator</div>
            <div className="text-[10px] text-slate-400">admin@kiranaconnect.in</div>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navigation.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key as AdminTab)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#159B65] text-white shadow-sm font-bold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-slate-700 text-slate-300">
                    {item.count}
                  </span>
                )}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-900 animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sign Out */}
        <div className="p-3 border-t border-slate-700/60">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Terminate Admin Session</span>
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden flex">
          <div className="w-64 bg-[#1E293B] h-full p-4 overflow-y-auto space-y-2 border-r border-slate-700">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <span className="font-bold text-white text-sm">Admin Navigation</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 p-1">✕</button>
            </div>
            <nav className="space-y-1">
              {navigation.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      setActiveTab(item.key as AdminTab);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/40'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* MAIN ADMIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-[#1E293B] border-b border-slate-700/60 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300"
            >
              ☰
            </button>
            <div>
              <h1 className="text-lg font-bold text-white capitalize flex items-center gap-2">
                {activeTab === 'overview' && 'Platform Activity & Revenue Overview'}
                {activeTab === 'shops' && 'Shop Approvals & Store Governance'}
                {activeTab === 'shopkeepers' && 'Merchant Account Registry'}
                {activeTab === 'customers' && 'Registered Customer Directory'}
                {activeTab === 'products' && 'Master Product Catalogue'}
                {activeTab === 'orders' && 'Platform-Wide Live Order Stream'}
                {activeTab === 'categories' && 'Grocery Categories & Taxonomies'}
                {activeTab === 'complaints' && 'Customer & Merchant Grievance Desk'}
                {activeTab === 'reports' && 'Growth Reports & Platform Analytics'}
                {activeTab === 'settings' && 'Platform Commission & Commission Rules'}
              </h1>
              <p className="text-xs text-slate-400">Kirana Connect Hyperlocal Network</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950 border border-emerald-700/80 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              API Online (FastAPI)
            </span>
            <Link
              href="/"
              target="_blank"
              className="text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700"
            >
              Customer Website ↗
            </Link>
          </div>
        </header>

        {/* CONTENT */}
        <main className="p-4 sm:p-8 space-y-6 flex-1">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 7 Core Platform Statistics Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 font-semibold uppercase">Total Registered Shops</div>
                  <div className="text-2xl font-black text-white mt-1">{shops.length}</div>
                  <div className="text-[11px] text-emerald-400 mt-0.5">Across Hyderabad</div>
                </div>

                <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 font-semibold uppercase">Approved & Active</div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">
                    {shops.filter(s => s.status === 'approved').length}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Accepting live orders</div>
                </div>

                <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 font-semibold uppercase">Pending Approvals</div>
                  <div className="text-2xl font-black text-amber-400 mt-1">
                    {shops.filter(s => s.status === 'pending').length}
                  </div>
                  <div className="text-[11px] text-amber-300 mt-0.5">Requires store verification</div>
                </div>

                <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 font-semibold uppercase">Registered Customers</div>
                  <div className="text-2xl font-black text-blue-400 mt-1">{metrics.total_customers}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Active buyer accounts</div>
                </div>

                <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 font-semibold uppercase">Master Products</div>
                  <div className="text-2xl font-black text-indigo-400 mt-1">{metrics.total_products || 361}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">In grocery catalog</div>
                </div>

                <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 font-semibold uppercase">Total Orders</div>
                  <div className="text-2xl font-black text-purple-400 mt-1">{orders.length + 120}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Processed on platform</div>
                </div>

                <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 font-semibold uppercase">Platform GMV</div>
                  <div className="text-2xl font-black text-[#159B65] mt-1">
                    ₹{metrics.platform_gmv.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-emerald-400 mt-0.5">Gross merchandise value</div>
                </div>

                <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 font-semibold uppercase">Platform Commission (5%)</div>
                  <div className="text-2xl font-black text-amber-400 mt-1">
                    ₹{Math.round(metrics.platform_gmv * 0.05).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Net revenue earned</div>
                </div>
              </div>

              {/* Pending Approvals Spotlight */}
              {shops.filter(s => s.status === 'pending').length > 0 && (
                <div className="bg-amber-950/40 border border-amber-800/80 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">⚠️</span>
                      <h3 className="text-sm font-bold text-amber-200">
                        Action Required: New Kirana Store Registration Awaiting Approval
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('shops')}
                      className="text-xs font-bold text-amber-400 hover:underline"
                    >
                      Manage in Shops Tab →
                    </button>
                  </div>

                  {shops.filter(s => s.status === 'pending').map(pendingShop => (
                    <div key={pendingShop.id} className="bg-[#1E293B] p-4 rounded-xl border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="font-bold text-white text-sm">{pendingShop.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Owner: <strong>{pendingShop.owner_name}</strong> • Phone: {pendingShop.phone} • {pendingShop.city}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          📍 {pendingShop.address}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateShopStatus(pendingShop.id, 'approved')}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
                        >
                          ✓ Approve Store Now
                        </button>
                        <button
                          onClick={() => handleUpdateShopStatus(pendingShop.id, 'rejected')}
                          className="px-3.5 py-2 rounded-xl bg-red-900/60 hover:bg-red-900 text-red-200 font-bold text-xs transition-colors cursor-pointer"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SHOP MANAGEMENT */}
          {activeTab === 'shops' && (
            <div className="bg-[#1E293B] rounded-2xl border border-slate-700 overflow-hidden shadow-xs">
              <div className="p-4 border-b border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm text-white">Registered Kirana Stores</h3>
                  <p className="text-xs text-slate-400">Approve new stores, audit addresses or suspend non-compliant partners</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800/80 text-slate-400 uppercase font-bold border-b border-slate-700">
                    <tr>
                      <th className="py-3 px-4">Store Name</th>
                      <th className="py-3 px-4">Owner / Contact</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Approval Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {shops.map(s => (
                      <tr key={s.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-4 font-bold text-white">
                          <div>{s.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">ID: {s.id}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">
                          <div className="font-medium text-white">{s.owner_name}</div>
                          <div className="font-mono text-slate-400">{s.phone}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">{s.address}</td>
                        <td className="py-3.5 px-4 text-slate-300">{s.category || 'General Store'}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                            s.status === 'approved' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                            s.status === 'pending' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                            'bg-red-950 text-red-400 border border-red-800'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {s.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleUpdateShopStatus(s.id, 'approved')}
                                  className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer"
                                  title="Approve this store"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleUpdateShopStatus(s.id, 'rejected')}
                                  className="px-2.5 py-1 rounded bg-red-700 text-white font-bold hover:bg-red-800 cursor-pointer"
                                  title="Reject registration"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {s.status === 'approved' && (
                              <button
                                onClick={() => handleUpdateShopStatus(s.id, 'suspended')}
                                className="px-2.5 py-1 rounded bg-amber-600 text-white font-bold hover:bg-amber-700 cursor-pointer"
                                title="Suspend store"
                              >
                                Suspend
                              </button>
                            )}
                            {s.status === 'suspended' && (
                              <button
                                onClick={() => handleUpdateShopStatus(s.id, 'approved')}
                                className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer"
                                title="Reactivate store"
                              >
                                Reactivate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: SHOPKEEPER DIRECTORY */}
          {activeTab === 'shopkeepers' && (
            <div className="bg-[#1E293B] rounded-2xl border border-slate-700 overflow-hidden shadow-xs">
              <div className="p-4 border-b border-slate-700/80">
                <h3 className="font-bold text-sm text-white">Merchant Partners Directory</h3>
                <p className="text-xs text-slate-400">All registered store owners with account status</p>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-400 uppercase font-bold border-b border-slate-700">
                  <tr>
                    <th className="py-3 px-4">Merchant Name</th>
                    <th className="py-3 px-4">Login Email</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Assigned Store</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {shopkeepers.map(sk => (
                    <tr key={sk.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-bold text-white">{sk.name}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">{sk.email}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">{sk.phone}</td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-400">{sk.shop_name}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          sk.status === 'approved' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                        }`}>
                          {sk.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="bg-[#1E293B] rounded-2xl border border-slate-700 overflow-hidden shadow-xs">
              <div className="p-4 border-b border-slate-700/80">
                <h3 className="font-bold text-sm text-white">Registered Customer Directory</h3>
                <p className="text-xs text-slate-400">Customer profiles, total grocery orders placed & platform spend</p>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-400 uppercase font-bold border-b border-slate-700">
                  <tr>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Delivery Address</th>
                    <th className="py-3 px-4">Orders</th>
                    <th className="py-3 px-4">Total GMV Spend</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {customers.map(c => (
                    <tr key={c.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-bold text-white">{c.name}</td>
                      <td className="py-3.5 px-4 text-slate-300 font-mono">{c.email}</td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono">{c.phone}</td>
                      <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">{c.address}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">{c.orders_placed}</td>
                      <td className="py-3.5 px-4 font-bold text-white">₹{c.total_spent}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-bold">
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: MASTER PRODUCTS CATALOGUE */}
          {activeTab === 'products' && (
            <MasterCatalogueSection />
          )}

          {/* TAB 6: MASTER ORDERS */}
          {activeTab === 'orders' && (
            <div className="bg-[#1E293B] rounded-2xl border border-slate-700 overflow-hidden shadow-xs">
              <div className="p-4 border-b border-slate-700/80 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-white">Live Platform Orders Feed</h3>
                  <p className="text-xs text-slate-400">Real-time orders flowing across all Kirana stores</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800/80 text-slate-400 uppercase font-bold border-b border-slate-700">
                    <tr>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Shop</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {orders.map(o => (
                      <tr key={o.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-4 font-mono font-bold text-white">#{o.id}</td>
                        <td className="py-3.5 px-4 font-semibold text-emerald-400">{o.shopName || 'Sri Lakshmi Super Bazaar'}</td>
                        <td className="py-3.5 px-4 text-slate-300">
                          <div>{o.customerName}</div>
                          <div className="text-[10px] font-mono text-slate-400">{o.customerPhone}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400">{o.items.length} item(s)</td>
                        <td className="py-3.5 px-4 font-bold text-white">₹{o.total}</td>
                        <td className="py-3.5 px-4 text-slate-300">{o.paymentMethod || 'UPI'}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            o.status === 'Delivered' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                            o.status === 'Order Placed' ? 'bg-blue-950 text-blue-400 border border-blue-800' :
                            'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 7: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {CATEGORIES.map(cat => (
                <div key={cat.id} className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{cat.icon}</span>
                    <div>
                      <div className="font-bold text-sm text-white">{cat.name}</div>
                      <div className="text-[11px] text-slate-400 font-telugu">{cat.nameTe}</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-400 bg-slate-800 px-2.5 py-1 rounded-lg">
                    {(cat as any).productCount || 12} items
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* TAB 8: COMPLAINTS */}
          {activeTab === 'complaints' && (
            <div className="space-y-4">
              <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-white">Customer & Merchant Grievance Desk</h3>
                  <p className="text-xs text-slate-400">Mediate order delivery issues, refund disputes and partner requests</p>
                </div>
              </div>

              <div className="space-y-3">
                {complaints.map(comp => (
                  <div key={comp.id} className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-amber-400 text-xs">#{comp.id}</span>
                        <span className="font-bold text-white text-sm">• {comp.type}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          comp.status === 'Resolved' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                        }`}>
                          {comp.status}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">Order: {comp.order_id}</span>
                    </div>

                    <p className="text-xs text-slate-300">
                      <strong>Raised By:</strong> {comp.raised_by} → <strong>Target:</strong> {comp.target}
                    </p>

                    <div className="p-3 bg-slate-900 rounded-xl text-xs text-slate-300 border border-slate-800">
                      <div className="font-semibold text-slate-400 mb-1">Issue Description:</div>
                      {comp.issue}
                    </div>

                    {comp.resolution && (
                      <div className="p-3 bg-emerald-950/40 border border-emerald-800/80 rounded-xl text-xs text-emerald-300">
                        <span className="font-bold">Official Resolution:</span> {comp.resolution}
                      </div>
                    )}

                    {comp.status !== 'Resolved' && (
                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={() => handleResolveComplaint(comp.id)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
                        >
                          ✓ Resolve Dispute / Record Solution
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: REPORTS */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 uppercase font-semibold">Weekly GMV Volume</div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">₹148,200</div>
                  <div className="text-[11px] text-emerald-400 mt-0.5">+24% vs last week</div>
                </div>
                <div className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 uppercase font-semibold">Voice Orders Share</div>
                  <div className="text-2xl font-black text-[#FF7A00] mt-1">68.4%</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Wispr Flow & Browser Mic</div>
                </div>
                <div className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700">
                  <div className="text-xs text-slate-400 uppercase font-semibold">Avg Delivery Turnaround</div>
                  <div className="text-2xl font-black text-blue-400 mt-1">21.4 Mins</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Hyperlocal within 1.5 km</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: VOICE AGENT INTELLIGENCE */}
          {activeTab === 'voice_agent' && (
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-700/80">
              <VoiceAgentAdminSection />
            </div>
          )}

          {/* TAB 10: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl bg-[#1E293B] p-6 rounded-2xl border border-slate-700 space-y-4">
              <h3 className="font-bold text-sm text-white pb-3 border-b border-slate-700">Platform Governance Rules</h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-700/60">
                  <span className="text-slate-400">Standard Platform Take Rate</span>
                  <span className="font-bold text-emerald-400">5.0%</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-700/60">
                  <span className="text-slate-400">Customer Delivery Convenience Fee</span>
                  <span className="font-bold text-white">₹5.00 fixed</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-700/60">
                  <span className="text-slate-400">Standard Merchant KYC SLA</span>
                  <span className="font-bold text-amber-400">4 Hours</span>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
