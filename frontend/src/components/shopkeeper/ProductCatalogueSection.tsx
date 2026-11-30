'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { api } from '../../services/api';
import {
  Search,
  Filter,
  Plus,
  Boxes,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit2,
  Save,
  X,
  Store,
  Layers,
  Sparkles,
  ArrowRight,
  Send,
  Eye,
  Check
} from 'lucide-react';

interface ProductCatalogueProps {
  shopId: string;
  shopName: string;
}

type SubTab = 'browse' | 'my_store' | 'add_flow' | 'custom_requests';

export default function ProductCatalogueSection({ shopId, shopName }: ProductCatalogueProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('browse');

  // Master Catalogue State
  const [masterProducts, setMasterProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [totalMasterCount, setTotalMasterCount] = useState(0);
  const [masterLoading, setMasterLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [page, setPage] = useState(1);

  // Shop Inventory State
  const [shopInventory, setShopInventory] = useState<any[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventorySearch, setInventorySearch] = useState('');
  const [editingInvItem, setEditingInvItem] = useState<any | null>(null);
  const [invEditForm, setInvEditForm] = useState({
    price: 0,
    stock_quantity: 0,
    is_available: true,
    discount_percent: 0
  });

  // Add Product to Store Modal
  const [selectedProductForAdd, setSelectedProductForAdd] = useState<any | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [initialStock, setInitialStock] = useState<number>(50);
  const [customDiscount, setCustomDiscount] = useState<number>(0);
  const [addSuccessMsg, setAddSuccessMsg] = useState<string | null>(null);

  // Custom Product Requests
  const [customRequests, setCustomRequests] = useState<any[]>([]);
  const [customForm, setCustomForm] = useState({
    product_name: '',
    category: 'Rice and Rice Products',
    subcategory: '',
    brand: '',
    unit: '1 kg',
    suggested_price: 50,
    notes: ''
  });
  const [customSubmitting, setCustomSubmitting] = useState(false);
  const [customSuccessMsg, setCustomSuccessMsg] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    loadCategoriesAndBrands();
    loadShopInventory();
    loadCustomRequests();
  }, [shopId]);

  useEffect(() => {
    loadMasterProducts();
  }, [searchQuery, selectedCategory, selectedBrand, page]);

  const loadCategoriesAndBrands = async () => {
    try {
      const [cats, brs] = await Promise.all([
        api.getCategories(),
        api.getBrands()
      ]);
      setCategories(cats || []);
      setBrands(brs || []);
    } catch (err) {
      console.error('Failed to load categories/brands:', err);
    }
  };

  const loadMasterProducts = async () => {
    setMasterLoading(true);
    try {
      const res = await api.getMasterProducts({
        query: searchQuery || undefined,
        category_id: selectedCategory || undefined,
        brand_id: selectedBrand || undefined,
        page,
        limit: 24
      });
      if (res && res.products) {
        setMasterProducts(res.products);
        setTotalMasterCount(res.total);
      }
    } catch (err) {
      console.error('Failed to load master products:', err);
    } finally {
      setMasterLoading(false);
    }
  };

  const loadShopInventory = async () => {
    setInventoryLoading(true);
    try {
      const items = await api.getShopInventory(shopId);
      setShopInventory(items || []);
    } catch (err) {
      console.error('Failed to load shop inventory:', err);
    } finally {
      setInventoryLoading(false);
    }
  };

  const loadCustomRequests = async () => {
    try {
      const reqs = await api.getCustomProductRequests();
      const shopReqs = (reqs || []).filter(r => r.shop_id === shopId.replace('-', '_'));
      setCustomRequests(shopReqs);
    } catch (err) {
      console.error('Failed to load custom requests:', err);
    }
  };

  // Open "Add to Store" modal
  const handleOpenAddModal = (product: any) => {
    setSelectedProductForAdd(product);
    const firstVar = product.variants && product.variants.length > 0 ? product.variants[0] : null;
    if (firstVar) {
      setSelectedVariantId(firstVar.id);
      setCustomPrice(firstVar.default_price || firstVar.mrp || 50);
    } else {
      setSelectedVariantId('');
      setCustomPrice(50);
    }
    setInitialStock(40);
    setCustomDiscount(0);
    setAddSuccessMsg(null);
  };

  // Commit adding product variant to shop inventory
  const handleSaveToShop = async () => {
    if (!selectedProductForAdd || !selectedVariantId) return;
    try {
      await api.addShopInventory(shopId, {
        master_product_id: selectedProductForAdd.id,
        variant_id: selectedVariantId,
        price: Number(customPrice),
        stock_quantity: Number(initialStock),
        is_available: true,
        discount_percent: Number(customDiscount)
      });
      setAddSuccessMsg(`"${selectedProductForAdd.name}" added to ${shopName}!`);
      loadShopInventory();
      setTimeout(() => {
        setSelectedProductForAdd(null);
        setAddSuccessMsg(null);
      }, 1500);
    } catch (err) {
      console.error('Failed to add product to inventory:', err);
      alert('Could not add product to store. Please try again.');
    }
  };

  // Save edited inventory item
  const handleSaveInvEdit = async (invId: string) => {
    try {
      await api.updateShopInventory(invId, {
        price: Number(invEditForm.price),
        stock_quantity: Number(invEditForm.stock_quantity),
        is_available: invEditForm.is_available,
        discount_percent: Number(invEditForm.discount_percent)
      });
      setEditingInvItem(null);
      loadShopInventory();
    } catch (err) {
      console.error('Failed to update inventory item:', err);
    }
  };

  // Remove from store
  const handleRemoveFromShop = async (invId: string, name: string) => {
    if (!confirm(`Remove "${name}" from your store? (This does not delete the master catalogue product)`)) {
      return;
    }
    try {
      await api.deleteShopInventory(invId);
      loadShopInventory();
    } catch (err) {
      console.error('Failed to delete item from shop:', err);
    }
  };

  // Submit custom product request
  const handleSubmitCustomRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomSubmitting(true);
    try {
      await api.submitCustomProduct({
        shop_id: shopId.replace('-', '_'),
        product_name: customForm.product_name,
        category: customForm.category,
        subcategory: customForm.subcategory || undefined,
        brand: customForm.brand || undefined,
        unit: customForm.unit,
        suggested_price: Number(customForm.suggested_price),
        notes: customForm.notes || undefined
      });
      setCustomSuccessMsg('Product request submitted! It will appear in your store once admin approves it.');
      setCustomForm({
        product_name: '',
        category: 'Rice and Rice Products',
        subcategory: '',
        brand: '',
        unit: '1 kg',
        suggested_price: 50,
        notes: ''
      });
      loadCustomRequests();
      setTimeout(() => setCustomSuccessMsg(null), 4000);
    } catch (err) {
      console.error('Failed to submit custom product request:', err);
      alert('Failed to submit request. Please try again.');
    } finally {
      setCustomSubmitting(false);
    }
  };

  // Filtered store inventory
  const filteredInventory = shopInventory.filter(item => {
    if (!inventorySearch) return true;
    const q = inventorySearch.toLowerCase();
    return (
      (item.product_name && item.product_name.toLowerCase().includes(q)) ||
      (item.brand && item.brand.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#086B49] via-[#0D825A] to-[#159B65] text-white p-6 rounded-2xl shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                Multi-Tenant Catalogue
              </span>
              <span className="text-emerald-100 text-xs">
                300+ Verified Master Essentials
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight">
              Product Catalogue & Store Inventory
            </h1>
            <p className="text-emerald-50 text-xs mt-1 max-w-xl">
              Browse the centralized Indian grocery catalogue, select products for {shopName}, and manage your independent pricing, stock, and promotional discounts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-white/20 text-center">
              <div className="text-lg font-black">{shopInventory.length}</div>
              <div className="text-[10px] uppercase font-bold text-emerald-100">My Store SKUs</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-white/20 text-center">
              <div className="text-lg font-black">{totalMasterCount}</div>
              <div className="text-[10px] uppercase font-bold text-emerald-100">Master Items</div>
            </div>
          </div>
        </div>

        {/* 4 Navigation Subtabs */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-white/15">
          <button
            onClick={() => setActiveSubTab('browse')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'browse'
                ? 'bg-white text-[#086B49] shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>A. Browse Master Catalogue</span>
            <span className="ml-1 text-[10px] bg-[#086B49]/10 px-1.5 py-0.5 rounded-full font-black">
              {totalMasterCount}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('my_store')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'my_store'
                ? 'bg-white text-[#086B49] shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>B. My Store Products</span>
            <span className="ml-1 text-[10px] bg-[#086B49]/10 px-1.5 py-0.5 rounded-full font-black">
              {shopInventory.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('add_flow')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'add_flow'
                ? 'bg-white text-[#086B49] shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>C. Add Products to Store</span>
          </button>

          <button
            onClick={() => setActiveSubTab('custom_requests')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'custom_requests'
                ? 'bg-white text-[#086B49] shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>D. Custom Products</span>
            {customRequests.length > 0 && (
              <span className="ml-1 text-[10px] bg-amber-400 text-amber-950 px-1.5 py-0.5 rounded-full font-black">
                {customRequests.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TAB A: BROWSE MASTER CATALOGUE */}
      {/* ========================================================= */}
      {activeSubTab === 'browse' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name in English, Telugu (బియ్యం), Hindi (चावल), brand or alias..."
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#159B65]/20 focus:border-[#159B65]"
              />
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              <select
                value={selectedCategory}
                onChange={e => { setSelectedCategory(e.target.value); setPage(1); }}
                className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#159B65]/20"
              >
                <option value="">All 22 Categories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name} ({c.product_count})
                  </option>
                ))}
              </select>

              <select
                value={selectedBrand}
                onChange={e => { setSelectedBrand(e.target.value); setPage(1); }}
                className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#159B65]/20"
              >
                <option value="">All Brands</option>
                {brands.map(b => (
                  <option key={b.id} value={b.name}>
                    {b.name} ({b.product_count})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Grid of Master Products */}
          {masterLoading ? (
            <div className="p-12 text-center text-gray-400 bg-white rounded-xl border border-gray-200">
              <div className="animate-spin w-8 h-8 border-4 border-[#159B65] border-t-transparent rounded-full mx-auto mb-3" />
              <p className="text-xs font-semibold">Loading master catalogue...</p>
            </div>
          ) : masterProducts.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-gray-200">
              <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-gray-700">No products match your search</h3>
              <p className="text-xs text-gray-400 mt-1">Try another keyword, or request a custom product via Tab D.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {masterProducts.map(prod => {
                const isAlreadyInStore = shopInventory.some(
                  inv => inv.master_product_id === prod.id
                );
                return (
                  <div
                    key={prod.id}
                    className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:border-[#159B65] transition-all hover:shadow-md group"
                  >
                    <div className="h-36 relative bg-gray-100 overflow-hidden">
                      <Image
                        src={prod.image_url}
                        alt={prod.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                      />
                      <span className="absolute top-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                        {prod.category}
                      </span>
                      {prod.brand && (
                        <span className="absolute top-2 right-2 bg-white/90 text-gray-800 text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                          {prod.brand}
                        </span>
                      )}
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-[#0F2C59] leading-snug line-clamp-1">
                          {prod.name}
                        </h4>
                        {(prod.name_te || prod.name_hi) && (
                          <p className="text-[11px] text-[#086B49] font-medium mt-0.5 line-clamp-1">
                            {prod.name_te || prod.name_hi}
                          </p>
                        )}
                        <p className="text-[10px] text-gray-500 mt-1 line-clamp-2">
                          {prod.description}
                        </p>

                        {/* Variants Preview */}
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {prod.variants?.map((v: any) => (
                            <span
                              key={v.id}
                              className="text-[9px] font-semibold bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded"
                            >
                              {v.variant_name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <div>
                          <div className="text-[9px] text-gray-400 font-semibold uppercase">Default MRP</div>
                          <div className="text-xs font-extrabold text-gray-800">
                            ₹{prod.variants?.[0]?.default_price || prod.variants?.[0]?.mrp || 50}
                          </div>
                        </div>

                        {isAlreadyInStore ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                            <Check className="w-3 h-3" /> In Store
                          </span>
                        ) : (
                          <button
                            onClick={() => handleOpenAddModal(prod)}
                            className="inline-flex items-center gap-1 bg-[#159B65] hover:bg-[#086B49] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-xs transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add to Store
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-200 text-xs">
            <span className="text-gray-500">
              Showing page {page} of {Math.ceil(totalMasterCount / 24) || 1} ({totalMasterCount} master items)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 cursor-pointer font-medium"
              >
                Previous
              </button>
              <button
                disabled={page >= Math.ceil(totalMasterCount / 24)}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 cursor-pointer font-medium"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB B: MY STORE PRODUCTS (INVENTORY) */}
      {/* ========================================================= */}
      {activeSubTab === 'my_store' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search within your store inventory..."
                value={inventorySearch}
                onChange={e => setInventorySearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#159B65]/20 focus:border-[#159B65]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveSubTab('browse')}
                className="inline-flex items-center gap-1.5 bg-[#159B65] text-white text-xs font-bold px-3.5 py-2 rounded-lg hover:bg-[#086B49] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add More from Master Catalogue
              </button>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAF9] text-[#4E5B56] border-b border-gray-200 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Product & Variant</th>
                    <th className="py-3 px-4">Category / Brand</th>
                    <th className="py-3 px-4">Selling Price (₹)</th>
                    <th className="py-3 px-4">Stock Qty</th>
                    <th className="py-3 px-4">Availability</th>
                    <th className="py-3 px-4">Discount (%)</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredInventory.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-gray-400">
                        No products in your store inventory yet. Click &quot;Browse Master Catalogue&quot; to add items!
                      </td>
                    </tr>
                  ) : (
                    filteredInventory.map(item => {
                      const isEditing = editingInvItem?.id === item.id;
                      return (
                        <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 relative rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                <Image
                                  src={item.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200'}
                                  alt={item.product_name}
                                  fill
                                  className="object-cover"
                                  unoptimized
                                />
                              </div>
                              <div>
                                <div className="font-bold text-gray-900 line-clamp-1">{item.product_name}</div>
                                <div className="text-[10px] font-semibold text-[#159B65] mt-0.5">
                                  Size: {item.variant_name}
                                </div>
                                {item.name_te && (
                                  <div className="text-[10px] text-gray-400">{item.name_te}</div>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4 text-gray-600">
                            <div>{item.category}</div>
                            <span className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 font-medium">
                              {item.brand}
                            </span>
                          </td>

                          <td className="py-3 px-4">
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.5"
                                value={invEditForm.price}
                                onChange={e => setInvEditForm({ ...invEditForm, price: parseFloat(e.target.value) || 0 })}
                                className="w-20 px-2 py-1 text-xs border border-[#159B65] rounded font-bold"
                              />
                            ) : (
                              <div>
                                <span className="font-extrabold text-gray-900">₹{item.price}</span>
                                {item.mrp > item.price && (
                                  <span className="text-[10px] text-gray-400 line-through ml-1.5">
                                    ₹{item.mrp}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-4">
                            {isEditing ? (
                              <input
                                type="number"
                                value={invEditForm.stock_quantity}
                                onChange={e => setInvEditForm({ ...invEditForm, stock_quantity: parseInt(e.target.value) || 0 })}
                                className="w-16 px-2 py-1 text-xs border border-[#159B65] rounded font-bold"
                              />
                            ) : (
                              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                item.stock_quantity <= 0
                                  ? 'bg-red-100 text-red-700'
                                  : item.stock_quantity <= 15
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                {item.stock_quantity} {item.unit}
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4">
                            {isEditing ? (
                              <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                                <input
                                  type="checkbox"
                                  checked={invEditForm.is_available}
                                  onChange={e => setInvEditForm({ ...invEditForm, is_available: e.target.checked })}
                                  className="accent-[#159B65]"
                                />
                                <span>In Stock</span>
                              </label>
                            ) : (
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                item.is_available && item.stock_quantity > 0
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-red-50 text-red-700 border border-red-200'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${item.is_available && item.stock_quantity > 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                {item.is_available && item.stock_quantity > 0 ? 'Available' : 'Out of Stock'}
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4">
                            {isEditing ? (
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={invEditForm.discount_percent}
                                onChange={e => setInvEditForm({ ...invEditForm, discount_percent: parseFloat(e.target.value) || 0 })}
                                className="w-16 px-2 py-1 text-xs border border-[#159B65] rounded font-bold"
                              />
                            ) : (
                              item.discount_percent > 0 ? (
                                <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                                  {item.discount_percent}% OFF
                                </span>
                              ) : (
                                <span className="text-gray-400 text-[10px]">—</span>
                              )
                            )}
                          </td>

                          <td className="py-3 px-4 text-right">
                            {isEditing ? (
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => handleSaveInvEdit(item.id)}
                                  className="p-1.5 bg-emerald-600 text-white rounded hover:bg-emerald-700 cursor-pointer"
                                  title="Save"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setEditingInvItem(null)}
                                  className="p-1.5 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 cursor-pointer"
                                  title="Cancel"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => {
                                    setEditingInvItem(item);
                                    setInvEditForm({
                                      price: item.price,
                                      stock_quantity: item.stock_quantity,
                                      is_available: item.is_available,
                                      discount_percent: item.discount_percent || 0
                                    });
                                  }}
                                  className="p-1.5 text-gray-500 hover:text-[#159B65] hover:bg-emerald-50 rounded cursor-pointer"
                                  title="Quick Edit Price & Stock"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleRemoveFromShop(item.id, item.product_name)}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                  title="Remove from Store"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB C: ADD PRODUCTS (GUIDED FLOW) */}
      {/* ========================================================= */}
      {activeSubTab === 'add_flow' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm max-w-2xl mx-auto space-y-6">
          <div>
            <h2 className="text-lg font-black text-[#0F2C59]">Select & Configure Store Product</h2>
            <p className="text-xs text-gray-500 mt-1">
              Pick any master product from the central database, choose your preferred packaging variant, and set your own store price.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Step 1: Pick Master Product
              </label>
              <select
                className="w-full text-xs p-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#159B65]/20 focus:border-[#159B65]"
                onChange={e => {
                  const p = masterProducts.find(m => m.id === e.target.value);
                  if (p) handleOpenAddModal(p);
                }}
              >
                <option value="">-- Choose from Master Catalogue ({totalMasterCount} items) --</option>
                {masterProducts.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.category}) - {p.brand}
                  </option>
                ))}
              </select>
            </div>

            {selectedProductForAdd && (
              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 relative rounded-lg overflow-hidden bg-white shrink-0">
                    <Image
                      src={selectedProductForAdd.image_url}
                      alt={selectedProductForAdd.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">{selectedProductForAdd.name}</h4>
                    <p className="text-[11px] text-[#086B49] font-medium">{selectedProductForAdd.name_te}</p>
                    <span className="text-[10px] text-gray-500">{selectedProductForAdd.category} • {selectedProductForAdd.brand}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Step 2: Choose Packaging Variant
                  </label>
                  <select
                    value={selectedVariantId}
                    onChange={e => {
                      setSelectedVariantId(e.target.value);
                      const v = selectedProductForAdd.variants.find((x: any) => x.id === e.target.value);
                      if (v) setCustomPrice(v.default_price || v.mrp);
                    }}
                    className="w-full text-xs p-2.5 bg-white border border-gray-300 rounded-xl"
                  >
                    {selectedProductForAdd.variants?.map((v: any) => (
                      <option key={v.id} value={v.id}>
                        {v.variant_name} — Standard MRP: ₹{v.mrp} (Default: ₹{v.default_price})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Your Selling Price (₹)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={customPrice}
                      onChange={e => setCustomPrice(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs p-2 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Initial Stock Quantity
                    </label>
                    <input
                      type="number"
                      value={initialStock}
                      onChange={e => setInitialStock(parseInt(e.target.value) || 0)}
                      className="w-full text-xs p-2 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Discount % (Optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="90"
                      value={customDiscount}
                      onChange={e => setCustomDiscount(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs p-2 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>
                </div>

                {addSuccessMsg && (
                  <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    {addSuccessMsg}
                  </div>
                )}

                <button
                  onClick={handleSaveToShop}
                  className="w-full bg-[#159B65] hover:bg-[#086B49] text-white text-xs font-bold py-2.5 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Confirm & Add to {shopName}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB D: CUSTOM PRODUCT REQUESTS */}
      {/* ========================================================= */}
      {activeSubTab === 'custom_requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submission Form */}
          <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-black text-[#0F2C59] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF7A00]" />
                Request Custom Product
              </h3>
              <p className="text-[11px] text-gray-500 mt-1">
                Cannot find an item in the Master Catalogue? Submit it here for admin verification and it will be added to the platform.
              </p>
            </div>

            <form onSubmit={handleSubmitCustomRequest} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Traditional Andhra Bellam Thotapuri"
                  value={customForm.product_name}
                  onChange={e => setCustomForm({ ...customForm, product_name: e.target.value })}
                  className="w-full text-xs p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#159B65]/20 focus:border-[#159B65]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Category *</label>
                <select
                  value={customForm.category}
                  onChange={e => setCustomForm({ ...customForm, category: e.target.value })}
                  className="w-full text-xs p-2 border border-gray-300 rounded-lg"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Brand (if any)</label>
                  <input
                    type="text"
                    placeholder="e.g. Local Mill"
                    value={customForm.brand}
                    onChange={e => setCustomForm({ ...customForm, brand: e.target.value })}
                    className="w-full text-xs p-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Unit</label>
                  <input
                    type="text"
                    placeholder="e.g. 1 kg, 500 g, piece"
                    value={customForm.unit}
                    onChange={e => setCustomForm({ ...customForm, unit: e.target.value })}
                    className="w-full text-xs p-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Suggested Price (₹)</label>
                <input
                  type="number"
                  step="0.5"
                  value={customForm.suggested_price}
                  onChange={e => setCustomForm({ ...customForm, suggested_price: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs p-2 border border-gray-300 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Notes / Description</label>
                <textarea
                  rows={2}
                  placeholder="Mention package details or regional demand..."
                  value={customForm.notes}
                  onChange={e => setCustomForm({ ...customForm, notes: e.target.value })}
                  className="w-full text-xs p-2 border border-gray-300 rounded-lg"
                />
              </div>

              {customSuccessMsg && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold rounded-lg flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  {customSuccessMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={customSubmitting}
                className="w-full bg-[#086B49] hover:bg-[#159B65] text-white text-xs font-bold py-2.5 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {customSubmitting ? 'Submitting...' : 'Submit to Admin for Review'}
              </button>
            </form>
          </div>

          {/* Submission History Table */}
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-black text-[#0F2C59]">My Submitted Custom Requests</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Track status of items you requested. Approved products are instantly seeded into the Master Catalogue.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAF9] text-[#4E5B56] border-b border-gray-200 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Unit / Price</th>
                    <th className="py-2.5 px-3">Submitted On</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customRequests.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-gray-400 text-xs">
                        No custom requests submitted yet.
                      </td>
                    </tr>
                  ) : (
                    customRequests.map(req => (
                      <tr key={req.id}>
                        <td className="py-2.5 px-3 font-bold text-gray-900">{req.product_name}</td>
                        <td className="py-2.5 px-3 text-gray-600">{req.category}</td>
                        <td className="py-2.5 px-3 font-semibold text-gray-800">
                          {req.unit} • ₹{req.suggested_price}
                        </td>
                        <td className="py-2.5 px-3 text-gray-500 text-[11px]">
                          {req.created_at ? new Date(req.created_at).toLocaleDateString() : 'Recent'}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            req.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : req.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal for 1-Click "Add to Store" from Browse view */}
      {selectedProductForAdd && activeSubTab === 'browse' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-black text-[#0F2C59]">Add to {shopName}</h3>
              <button
                onClick={() => setSelectedProductForAdd(null)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
              <div className="w-14 h-14 relative rounded-lg overflow-hidden bg-white shrink-0 border border-gray-200">
                <Image
                  src={selectedProductForAdd.image_url}
                  alt={selectedProductForAdd.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900">{selectedProductForAdd.name}</h4>
                <p className="text-[11px] text-[#159B65] font-semibold">{selectedProductForAdd.name_te}</p>
                <div className="text-[10px] text-gray-500 mt-0.5">
                  {selectedProductForAdd.category} • {selectedProductForAdd.brand}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Select Package Size</label>
              <select
                value={selectedVariantId}
                onChange={e => {
                  setSelectedVariantId(e.target.value);
                  const v = selectedProductForAdd.variants.find((x: any) => x.id === e.target.value);
                  if (v) setCustomPrice(v.default_price || v.mrp);
                }}
                className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              >
                {selectedProductForAdd.variants?.map((v: any) => (
                  <option key={v.id} value={v.id}>
                    {v.variant_name} (Standard MRP: ₹{v.mrp})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Selling Price (₹)</label>
                <input
                  type="number"
                  step="0.5"
                  value={customPrice}
                  onChange={e => setCustomPrice(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs p-2 border border-gray-200 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Initial Stock</label>
                <input
                  type="number"
                  value={initialStock}
                  onChange={e => setInitialStock(parseInt(e.target.value) || 0)}
                  className="w-full text-xs p-2 border border-gray-200 rounded-lg font-bold"
                />
              </div>
            </div>

            {addSuccessMsg && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {addSuccessMsg}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setSelectedProductForAdd(null)}
                className="flex-1 py-2 text-xs font-bold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveToShop}
                className="flex-1 py-2 text-xs font-bold text-white bg-[#159B65] hover:bg-[#086B49] rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Save to Inventory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
