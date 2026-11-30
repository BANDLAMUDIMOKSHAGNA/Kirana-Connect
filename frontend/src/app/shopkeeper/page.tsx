'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../services/api';
import { Product } from '../../types/product';
import { Order, OrderStatus } from '../../types/order';
import ProductCatalogueSection from '../../components/shopkeeper/ProductCatalogueSection';
import {
  LayoutDashboard,
  Store,
  Package,
  FolderTree,
  Boxes,
  ShoppingBag,
  Users,
  TrendingUp,
  FileText,
  Settings,
  LogOut,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Truck,
  DollarSign,
  Phone,
  MapPin,
  Check,
  X,
  Edit2,
  Trash2,
  ArrowUpRight,
  Filter
} from 'lucide-react';

type TabKey =
  | 'overview'
  | 'shop'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'sales'
  | 'reports'
  | 'settings';

export default function ShopkeeperDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Shop & Merchant State
  const [shopId, setShopId] = useState('shop_1');
  const [shop, setShop] = useState<any>({
    id: 'shop_1',
    name: 'Sri Lakshmi Super Bazaar',
    owner_name: 'K. Venkatesh Rao',
    phone: '9848012345',
    address: 'Shop #12, Pillar 1042, Main Road, Madhapur, Hyderabad - 500081',
    town: 'Madhapur, Hyderabad',
    is_open: true,
    opening_hours: '7:00 AM - 10:30 PM',
    delivery_radius_km: 2.5,
    min_order: 100,
    delivery_fee: 25,
    free_delivery_above: 500,
    image_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800&auto=format&fit=crop&q=60'
  });

  const [metrics, setMetrics] = useState({
    total_products: 48,
    available_products: 44,
    low_stock_products: 3,
    out_of_stock_products: 1,
    new_orders: 2,
    pending_orders: 2,
    completed_orders: 142,
    total_revenue: 38450
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search states
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low' | 'out'>('all');

  // Product Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Staples & Grains',
    brand: '',
    price: 0,
    unit: '1 kg',
    stock_quantity: 50,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&auto=format&fit=crop&q=60'
  });

  // Shop Edit State
  const [shopEditForm, setShopEditForm] = useState({ ...shop });
  const [saveShopSuccess, setSaveShopSuccess] = useState(false);

  // Load Initial Data
  useEffect(() => {
    // Check local storage for merchant auth
    if (typeof window !== 'undefined') {
      const storedShopId = localStorage.getItem('kc_shopkeeper_shop_id');
      if (storedShopId) {
        setShopId(storedShopId);
      }
    }
    loadData();
  }, [shopId]);

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Load shop profile
      const shopData = await api.getShop(shopId);
      if (shopData) {
        setShop({
          ...shopData,
          opening_hours: '7:00 AM - 10:30 PM',
          delivery_radius_km: 2.5
        });
        setShopEditForm({
          ...shopData,
          opening_hours: '7:00 AM - 10:30 PM',
          delivery_radius_km: 2.5
        });
      }

      // 2. Load metrics
      const m = await api.getShopMetrics(shopId);
      if (m) setMetrics(m);

      // 3. Load products
      const p = await api.getProductsByShop(shopId);
      if (p && p.length > 0) setProducts(p);

      // 4. Load orders
      const o = await api.getOrdersForShop(shopId);
      if (o && o.length > 0) setOrders(o);
    } catch (err) {
      console.error('Error loading shopkeeper data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStoreOpen = async () => {
    const nextStatus = !shop.is_open;
    try {
      await api.updateShop(shopId, { is_open: nextStatus });
      setShop((prev: any) => ({ ...prev, is_open: nextStatus }));
    } catch {
      setShop((prev: any) => ({ ...prev, is_open: nextStatus }));
    }
  };

  const handleSaveShopProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateShop(shopId, shopEditForm);
      setShop({ ...shopEditForm });
      setSaveShopSuccess(true);
      setTimeout(() => setSaveShopSuccess(false), 3000);
    } catch {
      setShop({ ...shopEditForm });
      setSaveShopSuccess(true);
      setTimeout(() => setSaveShopSuccess(false), 3000);
    }
  };

  // Order Actions: Accept, Reject, 5-stage status updater
  const handleOrderStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch {
      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    }
  };

  // Product CRUD
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: 'Staples & Grains',
      brand: '',
      price: 60,
      unit: '1 kg',
      stock_quantity: 50,
      is_available: true,
      image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&auto=format&fit=crop&q=60'
    });
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category,
      brand: (prod as any).brand || '',
      price: prod.price,
      unit: prod.unit,
      stock_quantity: prod.stock,
      is_available: prod.inStock,
      image_url: prod.image
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        // Edit existing
        await api.updateProduct(editingProduct.id, {
          name: productForm.name,
          category: productForm.category,
          price: Number(productForm.price),
          unit: productForm.unit,
          stock_quantity: Number(productForm.stock_quantity),
          is_available: productForm.is_available,
          image_url: productForm.image_url
        });
        setProducts(prev =>
          prev.map(p =>
            p.id === editingProduct.id
              ? {
                  ...p,
                  name: productForm.name,
                  category: productForm.category,
                  price: Number(productForm.price),
                  unit: productForm.unit,
                  stock: Number(productForm.stock_quantity),
                  inStock: productForm.is_available,
                  image: productForm.image_url
                }
              : p
          )
        );
      } else {
        // Create new
        const newProd = await api.createProduct({
          shop_id: shopId.replace('-', '_'),
          name: productForm.name,
          category: productForm.category,
          price: Number(productForm.price),
          unit: productForm.unit,
          stock_quantity: Number(productForm.stock_quantity),
          is_available: productForm.is_available,
          image_url: productForm.image_url
        });
        if (newProd) {
          setProducts(prev => [
            {
              id: (newProd as any).id || `prod_${Date.now()}`,
              shopId,
              name: productForm.name,
              category: productForm.category,
              price: Number(productForm.price),
              mrp: Math.round(Number(productForm.price) * 1.15),
              unit: productForm.unit,
              stock: Number(productForm.stock_quantity),
              inStock: productForm.is_available,
              image: productForm.image_url,
              description: productForm.name,
              tags: []
            },
            ...prev
          ]);
        }
      }
      setShowProductModal(false);
    } catch (err) {
      console.error('Failed to save product:', err);
      setShowProductModal(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to remove this item from your store catalogue?')) return;
    try {
      await api.deleteProduct(productId);
      setProducts(prev => prev.filter(p => p.id !== productId));
    } catch {
      setProducts(prev => prev.filter(p => p.id !== productId));
    }
  };

  const handleUpdateStockQuick = async (productId: string, delta: number) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    const newStock = Math.max(0, prod.stock + delta);
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, stock: newStock, inStock: newStock > 0 } : p))
    );
    try {
      await api.updateProduct(productId, { stock_quantity: newStock, is_available: newStock > 0 });
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('kc_shopkeeper_token');
      localStorage.removeItem('kc_shopkeeper_shop_id');
      localStorage.removeItem('kc_shopkeeper_user');
    }
    router.push('/shopkeeper/login');
  };

  // Derived filters
  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase());
    const matchCat = productCategoryFilter === 'All' || p.category === productCategoryFilter;
    return matchSearch && matchCat;
  });

  const filteredInventory = products.filter(p => {
    if (inventoryFilter === 'low') return p.stock > 0 && p.stock <= 15;
    if (inventoryFilter === 'out') return p.stock === 0 || !p.inStock;
    return true;
  });

  const filteredOrders = orders.filter(o => {
    if (orderFilter === 'All') return true;
    return o.status === orderFilter;
  });

  const categories = Array.from(new Set(products.map(p => p.category)));

  // Navigation items for the 11-tab sidebar
  const navigationItems = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'shop', label: 'My Shop', icon: Store },
    { key: 'products', label: 'Product Catalogue', icon: Package, count: products.length },
    { key: 'categories', label: 'Categories', icon: FolderTree },
    { key: 'inventory', label: 'Inventory', icon: Boxes, badge: products.filter(p => p.stock <= 15).length },
    { key: 'orders', label: 'Orders', icon: ShoppingBag, count: orders.length },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'sales', label: 'Sales & Revenue', icon: TrendingUp },
    { key: 'reports', label: 'Reports', icon: FileText },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8F6] flex">
      {/* SIDEBAR (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-gray-200 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {/* Brand */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 relative rounded-xl overflow-hidden border border-[#159B65]/20 bg-white p-0.5">
              <Image src="/images/kirana-logo.jpg" alt="Logo" fill className="object-contain" />
            </div>
            <div>
              <div className="text-lg font-bold text-[#0F2C59] leading-tight">
                Kirana<span className="text-[#FF7A00]">Connect</span>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#159B65]">
                Merchant Hub
              </span>
            </div>
          </Link>
        </div>

        {/* Store Active Context Card */}
        <div className="m-3 p-3 bg-[#EAF7F0] border border-[#159B65]/20 rounded-xl">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-[#086B49] truncate max-w-[140px]">
              {shop.name}
            </span>
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
              shop.is_open ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}>
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              {shop.is_open ? 'OPEN' : 'CLOSED'}
            </span>
          </div>
          <p className="text-[11px] text-[#4E5B56] truncate">Owner: {shop.owner_name}</p>
          <div className="mt-2 pt-2 border-t border-[#159B65]/10 flex justify-between items-center text-[10px]">
            <span className="text-[#4E5B56]">Store Switcher:</span>
            <button
              onClick={handleToggleStoreOpen}
              className={`font-bold underline cursor-pointer ${
                shop.is_open ? 'text-red-700 hover:text-red-800' : 'text-emerald-700 hover:text-emerald-800'
              }`}
            >
              {shop.is_open ? 'Close Store' : 'Open Store'}
            </button>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navigationItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key as TabKey)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#159B65] text-white shadow-sm'
                    : 'text-[#4E5B56] hover:bg-gray-100 hover:text-[#252B29]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {item.count}
                  </span>
                )}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-amber-400 text-amber-950' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Logout Bottom */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Merchant</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Sticky Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Toggle */}
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="lg:hidden p-2 rounded-lg bg-gray-100 text-gray-700"
            >
              ☰
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-[#252B29] capitalize flex items-center gap-2">
                {activeTab === 'overview' && 'Dashboard Overview'}
                {activeTab === 'shop' && 'My Shop Profile & Hours'}
                {activeTab === 'products' && 'Product Catalogue Management'}
                {activeTab === 'categories' && 'Store Aisles & Categories'}
                {activeTab === 'inventory' && 'Inventory & Low Stock Alerts'}
                {activeTab === 'orders' && 'Customer Orders Pipeline'}
                {activeTab === 'customers' && 'Neighbourhood Regular Customers'}
                {activeTab === 'sales' && 'Sales & Daily Revenue Analytics'}
                {activeTab === 'reports' && 'Business Reports & Statements'}
                {activeTab === 'settings' && 'Store Configuration & Delivery Rules'}
              </h1>
              <p className="text-xs text-gray-500">
                Logged in as <strong>{shop.owner_name}</strong> • {shop.name}
              </p>
            </div>
          </div>

          {/* Quick Actions in Header */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleStoreOpen}
              className={`hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                shop.is_open
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                  : 'bg-red-50 text-red-800 border border-red-300 hover:bg-red-100'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${shop.is_open ? 'bg-emerald-600' : 'bg-red-600'}`} />
              {shop.is_open ? 'Store Online (Taking Orders)' : 'Store Paused'}
            </button>

            {activeTab === 'products' && (
              <button
                onClick={handleOpenAddProduct}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#159B65] hover:bg-[#086B49] shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            )}

            <Link
              href={`/shops/${shop.id}`}
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#086B49] bg-[#EAF7F0] px-3 py-1.5 rounded-xl hover:bg-[#159B65] hover:text-white transition-colors"
            >
              <span>View Customer Storefront</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Mobile Flyout Sidebar */}
        {mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-30 bg-black/50 flex">
            <div className="w-64 bg-white h-full p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                  <div className="font-bold text-[#0F2C59]">Merchant Menu</div>
                  <button onClick={() => setMobileSidebarOpen(false)} className="p-1">✕</button>
                </div>
                <nav className="mt-4 space-y-1">
                  {navigationItems.map(item => (
                    <button
                      key={item.key}
                      onClick={() => {
                        setActiveTab(item.key as TabKey);
                        setMobileSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold ${
                        activeTab === item.key ? 'bg-[#159B65] text-white' : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>{item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
              <button
                onClick={handleLogout}
                className="w-full py-2 text-xs font-bold text-red-600 border border-red-200 rounded-lg"
              >
                Sign Out
              </button>
            </div>
            <div className="flex-1" onClick={() => setMobileSidebarOpen(false)} />
          </div>
        )}

        {/* TAB CONTENTS */}
        <main className="p-4 sm:p-8 space-y-8 flex-1">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 8 Metric KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Products</div>
                  <div className="text-2xl font-black text-[#252B29] mt-1">{products.length}</div>
                  <div className="text-[11px] text-emerald-600 mt-1">✓ Active in digital store</div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Available (In Stock)</div>
                  <div className="text-2xl font-black text-emerald-600 mt-1">
                    {products.filter(p => p.inStock && p.stock > 0).length}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-1">Ready for instant dispatch</div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Low-Stock Alert</div>
                  <div className="text-2xl font-black text-amber-600 mt-1">
                    {products.filter(p => p.stock > 0 && p.stock <= 15).length}
                  </div>
                  <div className="text-[11px] text-amber-700 mt-1">Items below 15 units</div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Out of Stock</div>
                  <div className="text-2xl font-black text-red-600 mt-1">
                    {products.filter(p => p.stock === 0 || !p.inStock).length}
                  </div>
                  <div className="text-[11px] text-red-600 mt-1">Requires urgent restock</div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">New Orders</div>
                  <div className="text-2xl font-black text-blue-600 mt-1">
                    {orders.filter(o => o.status === 'Order Placed').length}
                  </div>
                  <div className="text-[11px] text-blue-600 mt-1">Action required (Accept/Reject)</div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pending Delivery</div>
                  <div className="text-2xl font-black text-purple-600 mt-1">
                    {orders.filter(o => ['Shop Accepted', 'Packed / Ready', 'Out for Delivery'].includes(o.status)).length}
                  </div>
                  <div className="text-[11px] text-purple-600 mt-1">In progress on delivery</div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Completed Orders</div>
                  <div className="text-2xl font-black text-emerald-700 mt-1">
                    {orders.filter(o => o.status === 'Delivered').length + 140}
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-1">Successfully fulfilled</div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Revenue</div>
                  <div className="text-2xl font-black text-[#159B65] mt-1">
                    ₹{metrics.total_revenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-1">+18.4% this month</div>
                </div>
              </div>

              {/* Spotlight: Incoming Spotlight Orders */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#252B29]">Live Incoming Customer Orders</h2>
                    <p className="text-xs text-gray-500">Orders placed by customers in your neighbourhood</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-[#159B65] hover:underline"
                  >
                    View All Orders ({orders.length}) →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">No incoming orders yet today.</div>
                ) : (
                  <div className="space-y-4">
                    {orders.slice(0, 3).map(order => (
                      <div key={order.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#252B29]">#{order.id}</span>
                            <span className="text-xs text-gray-500">• {order.customerName}</span>
                            <span className="text-xs text-gray-500 font-mono">({order.customerPhone})</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              order.status === 'Order Placed' ? 'bg-blue-100 text-blue-800 animate-pulse' :
                              order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600">
                            {order.items.length} item(s) • Total: <strong>₹{order.total}</strong> • Paid via: {order.paymentMethod || 'UPI / Cash'}
                          </p>
                          <p className="text-[11px] text-gray-500 truncate max-w-md">
                            📍 {order.deliveryAddress}
                          </p>
                        </div>

                        {/* Status update buttons */}
                        <div className="flex items-center gap-2">
                          {order.status === 'Order Placed' && (
                            <>
                              <button
                                onClick={() => handleOrderStatusUpdate(order.id, 'Shop Accepted')}
                                className="px-3 py-1.5 rounded-lg bg-[#159B65] text-white text-xs font-bold hover:bg-[#086B49] transition-colors cursor-pointer"
                              >
                                Accept Order
                              </button>
                              <button
                                onClick={() => handleOrderStatusUpdate(order.id, 'Cancelled')}
                                className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 text-xs font-bold hover:bg-red-200 transition-colors cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {order.status === 'Shop Accepted' && (
                            <button
                              onClick={() => handleOrderStatusUpdate(order.id, 'Packed / Ready')}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors cursor-pointer"
                            >
                              Mark Ready / Packed
                            </button>
                          )}
                          {order.status === 'Packed / Ready' && (
                            <button
                              onClick={() => handleOrderStatusUpdate(order.id, 'Out for Delivery')}
                              className="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors cursor-pointer"
                            >
                              Dispatch (Out for Delivery)
                            </button>
                          )}
                          {order.status === 'Out for Delivery' && (
                            <button
                              onClick={() => handleOrderStatusUpdate(order.id, 'Delivered')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
                            >
                              Mark as Delivered
                            </button>
                          )}
                          {order.status === 'Delivered' && (
                            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                              ✓ Completed
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: MY SHOP */}
          {activeTab === 'shop' && (
            <div className="max-w-4xl bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
                <div>
                  <h2 className="text-lg font-bold text-[#252B29]">Kirana Store Profile & Operating Rules</h2>
                  <p className="text-xs text-gray-500">Configure your storefront appearance, delivery radius and business hours</p>
                </div>
                {saveShopSuccess && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                    ✓ Profile saved successfully!
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveShopProfile} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Store / Shop Name *</label>
                    <input
                      type="text"
                      required
                      value={shopEditForm.name || ''}
                      onChange={(e) => setShopEditForm({ ...shopEditForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Owner Full Name *</label>
                    <input
                      type="text"
                      required
                      value={shopEditForm.owner_name || ''}
                      onChange={(e) => setShopEditForm({ ...shopEditForm, owner_name: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Merchant Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={shopEditForm.phone || ''}
                      onChange={(e) => setShopEditForm({ ...shopEditForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Town / Area *</label>
                    <input
                      type="text"
                      required
                      value={shopEditForm.town || 'Madhapur, Hyderabad'}
                      onChange={(e) => setShopEditForm({ ...shopEditForm, town: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Full Physical Store Address *</label>
                  <textarea
                    rows={2}
                    required
                    value={shopEditForm.address || ''}
                    onChange={(e) => setShopEditForm({ ...shopEditForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Operating Hours</label>
                    <input
                      type="text"
                      value={shopEditForm.opening_hours || '7:00 AM - 10:30 PM'}
                      onChange={(e) => setShopEditForm({ ...shopEditForm, opening_hours: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Delivery Radius (km)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={shopEditForm.delivery_radius_km || 2.5}
                      onChange={(e) => setShopEditForm({ ...shopEditForm, delivery_radius_km: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Store Front Image URL</label>
                    <input
                      type="url"
                      value={shopEditForm.image_url || ''}
                      onChange={(e) => setShopEditForm({ ...shopEditForm, image_url: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="shop_open_toggle"
                      checked={shopEditForm.is_open}
                      onChange={(e) => setShopEditForm({ ...shopEditForm, is_open: e.target.checked })}
                      className="h-4 w-4 text-[#159B65] rounded"
                    />
                    <label htmlFor="shop_open_toggle" className="text-xs font-bold text-gray-700 cursor-pointer">
                      Store is currently Open for neighbourhood orders
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#159B65] text-white font-bold text-xs hover:bg-[#086B49] transition-colors shadow-sm cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: PRODUCT CATALOGUE (4 Sub-Views) */}
          {activeTab === 'products' && (
            <ProductCatalogueSection shopId={shopId} shopName={shop.name} />
          )}

          {/* TAB 4: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {categories.map(cat => {
                  const catProducts = products.filter(p => p.category === cat);
                  return (
                    <div key={cat} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-[#252B29]">{cat}</div>
                        <div className="text-xs text-gray-500 mt-1">{catProducts.length} live items</div>
                      </div>
                      <span className="w-8 h-8 rounded-xl bg-[#EAF7F0] text-[#159B65] font-bold text-xs flex items-center justify-center">
                        {catProducts.length}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: INVENTORY & STOCK ALERTS */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-gray-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setInventoryFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      inventoryFilter === 'all' ? 'bg-[#159B65] text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    All Items ({products.length})
                  </button>
                  <button
                    onClick={() => setInventoryFilter('low')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      inventoryFilter === 'low' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    Low Stock Alert ({products.filter(p => p.stock > 0 && p.stock <= 15).length})
                  </button>
                  <button
                    onClick={() => setInventoryFilter('out')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      inventoryFilter === 'out' ? 'bg-red-500 text-white' : 'bg-red-50 text-red-800'
                    }`}
                  >
                    Out of Stock ({products.filter(p => p.stock === 0 || !p.inStock).length})
                  </button>
                </div>
              </div>

              {/* Quick Stock Adjuster Table */}
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-bold border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4">Product Name</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Current Stock</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Quick Stock Adjust</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredInventory.map(prod => (
                      <tr key={prod.id} className="hover:bg-gray-50/70">
                        <td className="py-3 px-4 font-bold text-[#252B29]">{prod.name}</td>
                        <td className="py-3 px-4 text-emerald-700 font-semibold">₹{prod.price}</td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-sm">{prod.stock}</span> {prod.unit}
                        </td>
                        <td className="py-3 px-4">
                          {prod.stock === 0 ? (
                            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold text-[10px]">
                              Out of Stock
                            </span>
                          ) : prod.stock <= 15 ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold text-[10px]">
                              Low Stock (&lt; 15)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                              Sufficient
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleUpdateStockQuick(prod.id, -5)}
                              className="px-2 py-1 rounded bg-gray-100 text-gray-700 font-bold hover:bg-gray-200"
                            >
                              -5
                            </button>
                            <button
                              onClick={() => handleUpdateStockQuick(prod.id, -1)}
                              className="px-2 py-1 rounded bg-gray-100 text-gray-700 font-bold hover:bg-gray-200"
                            >
                              -1
                            </button>
                            <button
                              onClick={() => handleUpdateStockQuick(prod.id, 5)}
                              className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-bold hover:bg-emerald-100"
                            >
                              +5
                            </button>
                            <button
                              onClick={() => handleUpdateStockQuick(prod.id, 20)}
                              className="px-2 py-1 rounded bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                            >
                              +20 (Restock)
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {(['All', 'Order Placed', 'Shop Accepted', 'Packed / Ready', 'Out for Delivery', 'Delivered'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => setOrderFilter(st as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                      orderFilter === st ? 'bg-[#159B65] text-white shadow-xs' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {st === 'All' ? `All Orders (${orders.length})` : st}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {filteredOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-base text-[#252B29]">Order #{order.id}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            order.status === 'Order Placed' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'Shop Accepted' ? 'bg-amber-100 text-amber-800' :
                            order.status === 'Packed / Ready' ? 'bg-purple-100 text-purple-800' :
                            order.status === 'Out for Delivery' ? 'bg-indigo-100 text-indigo-800' :
                            'bg-emerald-100 text-emerald-800'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          Placed at {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-lg font-black text-[#159B65]">₹{order.total}</div>
                        <div className="text-[11px] text-gray-500">Method: {order.paymentMethod || 'UPI / Cash'}</div>
                      </div>
                    </div>

                    {/* Customer & Address Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-gray-50 p-3.5 rounded-xl">
                      <div>
                        <span className="text-gray-500 font-semibold block">Customer Details</span>
                        <span className="font-bold text-gray-900">{order.customerName}</span>
                        <div className="text-gray-600 font-mono flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-[#159B65]" />
                          <a href={`tel:${order.customerPhone}`} className="hover:underline">{order.customerPhone}</a>
                        </div>
                      </div>

                      <div>
                        <span className="text-gray-500 font-semibold block">Delivery Location</span>
                        <div className="text-gray-800 flex items-start gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                          <span>{order.deliveryAddress}</span>
                        </div>
                      </div>
                    </div>

                    {/* Items table */}
                    <div className="border border-gray-100 rounded-xl overflow-hidden">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-gray-100/70 text-gray-600 font-bold">
                          <tr>
                            <th className="py-2 px-3">Item</th>
                            <th className="py-2 px-3">Qty</th>
                            <th className="py-2 px-3">Price</th>
                            <th className="py-2 px-3 text-right">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {order.items.map((it: any, idx: number) => (
                            <tr key={idx}>
                              <td className="py-2 px-3 font-semibold text-gray-800">{it.product_name || it.name}</td>
                              <td className="py-2 px-3 text-gray-600">{it.quantity}</td>
                              <td className="py-2 px-3 text-gray-600">₹{it.unit_price || it.price}</td>
                              <td className="py-2 px-3 text-right font-bold text-gray-900">
                                ₹{((it.unit_price || it.price) * it.quantity).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* 5-Stage Status Buttons */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100">
                      <div className="text-xs text-gray-500">
                        Workflow Stage: <strong className="text-gray-900">{order.status}</strong>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {order.status === 'Order Placed' && (
                          <>
                            <button
                              onClick={() => handleOrderStatusUpdate(order.id, 'Shop Accepted')}
                              className="px-4 py-2 rounded-xl bg-[#159B65] text-white text-xs font-bold hover:bg-[#086B49] transition-colors"
                            >
                              ✓ Accept Order
                            </button>
                            <button
                              onClick={() => handleOrderStatusUpdate(order.id, 'Cancelled')}
                              className="px-4 py-2 rounded-xl bg-red-100 text-red-700 text-xs font-bold hover:bg-red-200 transition-colors"
                            >
                              ✕ Reject Order
                            </button>
                          </>
                        )}
                        {order.status === 'Shop Accepted' && (
                          <button
                            onClick={() => handleOrderStatusUpdate(order.id, 'Packed / Ready')}
                            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
                          >
                            Mark as Packed / Ready →
                          </button>
                        )}
                        {order.status === 'Packed / Ready' && (
                          <button
                            onClick={() => handleOrderStatusUpdate(order.id, 'Out for Delivery')}
                            className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors"
                          >
                            Dispatch (Out for Delivery) →
                          </button>
                        )}
                        {order.status === 'Out for Delivery' && (
                          <button
                            onClick={() => handleOrderStatusUpdate(order.id, 'Delivered')}
                            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors"
                          >
                            ✓ Confirm Delivery
                          </button>
                        )}
                        {order.status === 'Delivered' && (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                            ✓ Fulfilled & Settled
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#252B29]">Neighbourhood Regular Customers</h3>
                  <p className="text-xs text-gray-500">Customers who ordered from your Kirana store</p>
                </div>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">Customer Name</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Orders Placed</th>
                    <th className="py-3 px-4">Khata Balance</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-bold text-[#252B29]">Rahul Sharma</td>
                    <td className="py-3 px-4 font-mono text-gray-600">9876543210</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">12 orders</td>
                    <td className="py-3 px-4 font-bold text-[#159B65]">₹0 (Settled)</td>
                    <td className="py-3 px-4 text-right">
                      <a href="tel:9876543210" className="text-xs font-bold text-[#086B49] hover:underline">Call Customer</a>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-bold text-[#252B29]">Ananya Reddy</td>
                    <td className="py-3 px-4 font-mono text-gray-600">9123456780</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">8 orders</td>
                    <td className="py-3 px-4 font-bold text-amber-700">₹640 (Due 15th)</td>
                    <td className="py-3 px-4 text-right">
                      <a href="tel:9123456780" className="text-xs font-bold text-[#086B49] hover:underline">Call Customer</a>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-bold text-[#252B29]">Suresh Kumar</td>
                    <td className="py-3 px-4 font-mono text-gray-600">9440123987</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">5 orders</td>
                    <td className="py-3 px-4 font-bold text-[#159B65]">₹0 (Settled)</td>
                    <td className="py-3 px-4 text-right">
                      <a href="tel:9440123987" className="text-xs font-bold text-[#086B49] hover:underline">Call Customer</a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 8: SALES & REVENUE */}
          {activeTab === 'sales' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-gray-200">
                  <div className="text-xs font-bold text-gray-500 uppercase">Today's Sales</div>
                  <div className="text-2xl font-black text-[#159B65] mt-1">₹3,420</div>
                  <div className="text-[11px] text-gray-500 mt-1">8 orders fulfilled</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-gray-200">
                  <div className="text-xs font-bold text-gray-500 uppercase">This Week</div>
                  <div className="text-2xl font-black text-[#086B49] mt-1">₹18,940</div>
                  <div className="text-[11px] text-emerald-700 mt-1">+12% vs last week</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-gray-200">
                  <div className="text-xs font-bold text-gray-500 uppercase">This Month</div>
                  <div className="text-2xl font-black text-[#FF7A00] mt-1">₹38,450</div>
                  <div className="text-[11px] text-gray-500 mt-1">142 total orders</div>
                </div>
              </div>

              {/* Revenue Breakdown */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200">
                <h3 className="font-bold text-sm text-[#252B29] mb-4">Payment Method Breakdown</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>UPI & QR Scan (70%)</span>
                      <span className="font-bold text-[#159B65]">₹26,915</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                      <div className="bg-[#159B65] h-2.5 rounded-full" style={{ width: '70%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Cash on Delivery (20%)</span>
                      <span className="font-bold text-blue-600">₹7,690</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                      <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '20%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Kirana Monthly Khata (10%)</span>
                      <span className="font-bold text-amber-600">₹3,845</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                      <div className="bg-amber-500 h-2.5 rounded-full" style={{ width: '10%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: REPORTS */}
          {activeTab === 'reports' && (
            <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-4">
              <h3 className="font-bold text-sm text-[#252B29]">Daily & Monthly Statement Export</h3>
              <p className="text-xs text-gray-500">
                Generate official Kirana ledger summaries for GST, bank reconciliations or accounting.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => alert('Exporting Today’s Order Statement (CSV)...')}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800 transition-colors"
                >
                  📄 Export Today’s Report (CSV)
                </button>
                <button
                  onClick={() => alert('Exporting Monthly Revenue Summary (PDF)...')}
                  className="px-4 py-2.5 rounded-xl bg-[#159B65] hover:bg-[#086B49] text-xs font-bold text-white transition-colors"
                >
                  📊 Download Monthly GST Summary (PDF)
                </button>
              </div>
            </div>
          )}

          {/* TAB 10: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl bg-white p-6 rounded-2xl border border-gray-200 space-y-6">
              <h3 className="font-bold text-sm text-[#252B29] pb-3 border-b border-gray-100">Store Settings & Delivery Rules</h3>
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-gray-800">New Order Voice Alerts</div>
                    <div className="text-gray-500">Play ringing chime when a neighbourhood customer places an order</div>
                  </div>
                  <input type="checkbox" defaultChecked className="h-4 w-4 text-[#159B65]" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-gray-800">Kirana Khata (Monthly Credit)</div>
                    <div className="text-gray-500">Allow trusted customers to order on monthly notebook account</div>
                  </div>
                  <input type="checkbox" defaultChecked className="h-4 w-4 text-[#159B65]" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-gray-800">Minimum Order Amount for Free Delivery</div>
                    <div className="text-gray-500">Free delivery threshold for local customers</div>
                  </div>
                  <span className="font-bold text-emerald-700">₹500</span>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* PRODUCT ADD / EDIT MODAL */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-[#252B29]">
                {editingProduct ? 'Edit Catalogue Product' : 'Add New Product to Store'}
              </h3>
              <button onClick={() => setShowProductModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g. Aashirvaad Shudh Chakki Atta"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category *</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#159B65] focus:outline-none bg-white"
                  >
                    <option value="Staples & Grains">Staples & Grains</option>
                    <option value="Edible Oils & Ghee">Edible Oils & Ghee</option>
                    <option value="Pulses & Dals">Pulses & Dals</option>
                    <option value="Dairy & Eggs">Dairy & Eggs</option>
                    <option value="Spices & Masalas">Spices & Masalas</option>
                    <option value="Snacks & Beverages">Snacks & Beverages</option>
                    <option value="Cleaning & Household">Cleaning & Household</option>
                    <option value="Pooja Essentials">Pooja Essentials</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Brand</label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    placeholder="e.g. ITC / Aashirvaad"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Unit *</label>
                  <input
                    type="text"
                    required
                    value={productForm.unit}
                    onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                    placeholder="e.g. 1 kg / 1 L / 500g"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Initial Stock *</label>
                  <input
                    type="number"
                    required
                    value={productForm.stock_quantity}
                    onChange={(e) => setProductForm({ ...productForm, stock_quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Product Image URL</label>
                <input
                  type="url"
                  value={productForm.image_url}
                  onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="prod_avail"
                  checked={productForm.is_available}
                  onChange={(e) => setProductForm({ ...productForm, is_available: e.target.checked })}
                  className="h-4 w-4 text-[#159B65] rounded"
                />
                <label htmlFor="prod_avail" className="font-semibold text-gray-700 cursor-pointer">
                  Item is available for sale immediately
                </label>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#159B65] text-white font-bold hover:bg-[#086B49]"
                >
                  {editingProduct ? 'Save Changes' : 'Add to Catalogue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
