'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { api } from '../../services/api';
import {
  Package,
  Search,
  Filter,
  Plus,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileSpreadsheet,
  Edit2,
  Trash2,
  Eye,
  Check,
  X,
  Sparkles,
  RefreshCw,
  Layers,
  ArrowRight
} from 'lucide-react';

export default function MasterCatalogueSection() {
  const [activeSubTab, setActiveSubTab] = useState<'catalogue' | 'csv_import' | 'review_requests'>('catalogue');

  // Master Catalogue state
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [page, setPage] = useState(1);

  // Create / Edit Master Product Modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    english_name: '',
    name_te: '',
    name_hi: '',
    category_id: 'cat_rice',
    subcategory: 'Raw Rice',
    brand_id: 'brand_1',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500',
    search_aliases: '',
    variants: [
      { variant_name: '1 kg Pouch', quantity: 1, unit: 'kg', package_type: 'Pouch', mrp: 65, default_price: 58 }
    ]
  });

  // CSV Import State
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importSummary, setImportSummary] = useState<any | null>(null);
  const [validatingCsv, setValidatingCsv] = useState(false);
  const [committingCsv, setCommittingCsv] = useState(false);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);

  // Custom Product Requests Queue
  const [customRequests, setCustomRequests] = useState<any[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);

  useEffect(() => {
    loadMeta();
    loadCustomRequests();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [searchQuery, selectedCategory, selectedBrand, page]);

  const loadMeta = async () => {
    try {
      const [cats, brs] = await Promise.all([
        api.getCategories(),
        api.getBrands()
      ]);
      setCategories(cats || []);
      setBrands(brs || []);
    } catch (err) {
      console.error('Failed to load catalog metadata:', err);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getMasterProducts({
        query: searchQuery || undefined,
        category_id: selectedCategory || undefined,
        brand_id: selectedBrand || undefined,
        page,
        limit: 20
      });
      if (res && res.products) {
        setProducts(res.products);
        setTotalCount(res.total);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCustomRequests = async () => {
    setRequestsLoading(true);
    try {
      const reqs = await api.getCustomProductRequests();
      setCustomRequests(reqs || []);
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setRequestsLoading(false);
    }
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      english_name: '',
      name_te: '',
      name_hi: '',
      category_id: categories[0]?.id || 'cat_rice',
      subcategory: 'General',
      brand_id: brands[0]?.id || 'brand_1',
      description: '',
      image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500',
      search_aliases: '',
      variants: [
        { variant_name: '1 kg Pouch', quantity: 1, unit: 'kg', package_type: 'Pouch', mrp: 60, default_price: 52 }
      ]
    });
    setShowProductModal(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (prod: any) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      english_name: prod.english_name || prod.name,
      name_te: prod.name_te || '',
      name_hi: prod.name_hi || '',
      category_id: prod.category_id || categories[0]?.id,
      subcategory: prod.subcategory || '',
      brand_id: prod.brand_id || brands[0]?.id,
      description: prod.description || '',
      image_url: prod.image_url,
      search_aliases: (prod.search_aliases || []).join(', '),
      variants: prod.variants || [
        { variant_name: '1 unit', quantity: 1, unit: 'piece', package_type: 'Pouch', mrp: 50, default_price: 45 }
      ]
    });
    setShowProductModal(true);
  };

  // Save Master Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const aliasesArray = productForm.search_aliases
        .split(',')
        .map(s => s.trim().toLowerCase())
        .filter(Boolean);

      if (editingProduct) {
        await api.updateMasterProduct(editingProduct.id, {
          name: productForm.name,
          category_id: productForm.category_id,
          subcategory: productForm.subcategory,
          brand_id: productForm.brand_id,
          description: productForm.description,
          image_url: productForm.image_url,
          name_te: productForm.name_te,
          name_hi: productForm.name_hi,
          search_aliases: aliasesArray
        });
      } else {
        await api.createMasterProduct({
          name: productForm.name,
          english_name: productForm.english_name || productForm.name,
          category_id: productForm.category_id,
          subcategory: productForm.subcategory,
          brand_id: productForm.brand_id,
          description: productForm.description,
          image_url: productForm.image_url,
          name_te: productForm.name_te,
          name_hi: productForm.name_hi,
          search_aliases: aliasesArray,
          variants: productForm.variants
        });
      }
      setShowProductModal(false);
      loadProducts();
    } catch (err) {
      console.error('Failed to save master product:', err);
      alert('Could not save master product.');
    }
  };

  // Soft Archive Product
  const handleArchiveProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to archive "${name}"? It will safely remain in past order logs.`)) {
      return;
    }
    try {
      await api.deleteMasterProduct(id);
      loadProducts();
    } catch (err) {
      console.error('Failed to archive product:', err);
    }
  };

  // Handle CSV File Selection
  const handleSelectCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
      setImportSummary(null);
      setImportSuccessMsg(null);
    }
  };

  // Preview & Validate CSV
  const handleValidateCsv = async () => {
    if (!csvFile) return;
    setValidatingCsv(true);
    try {
      const summary = await api.importCatalogCSV(csvFile, false);
      setImportSummary(summary);
    } catch (err: any) {
      alert(`Validation error: ${err.message}`);
    } finally {
      setValidatingCsv(false);
    }
  };

  // Confirm CSV Commit
  const handleCommitCsv = async () => {
    if (!csvFile) return;
    setCommittingCsv(true);
    try {
      const result = await api.importCatalogCSV(csvFile, true);
      setImportSuccessMsg(`Successfully imported ${result.valid_rows - result.duplicate_rows} new master products!`);
      loadProducts();
      setCsvFile(null);
      setImportSummary(null);
    } catch (err: any) {
      alert(`Import failed: ${err.message}`);
    } finally {
      setCommittingCsv(false);
    }
  };

  // Approve or Reject Custom Product Request
  const handleReviewRequest = async (reqId: string, status: 'approved' | 'rejected') => {
    try {
      await api.reviewCustomProduct(reqId, status);
      loadCustomRequests();
      if (status === 'approved') {
        loadProducts(); // Fresh product was created
      }
    } catch (err) {
      console.error('Failed to review request:', err);
    }
  };

  const sampleCsvUrl = api.getSampleCSVUrl();
  const exportCsvUrl = api.getExportCSVUrl();

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0F2C59] via-[#1E3E62] to-[#086B49] text-white p-6 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#FF7A00] text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
              Platform Admin
            </span>
            <span className="text-gray-200 text-xs font-semibold">
              Central Master Product Catalogue ({totalCount} items)
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Master Product Catalogue Governance</h1>
          <p className="text-gray-300 text-xs mt-1 max-w-xl">
            Centrally manage grocery master items across all 22 categories, oversee variant packaging, execute bulk CSV imports, and review shopkeeper submissions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={sampleCsvUrl}
            download="master_catalog_sample_300.csv"
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/20 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download 300+ Sample CSV
          </a>
          <a
            href={exportCsvUrl}
            download="master_catalog_export.csv"
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/20 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Live CSV
          </a>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 bg-[#FF7A00] hover:bg-[#e06b00] text-white text-xs font-black px-4 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Master Product
          </button>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveSubTab('catalogue')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'catalogue'
              ? 'bg-[#0F2C59] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          Master Items ({totalCount})
        </button>
        <button
          onClick={() => setActiveSubTab('csv_import')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'csv_import'
              ? 'bg-[#0F2C59] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          Bulk CSV Import
        </button>
        <button
          onClick={() => setActiveSubTab('review_requests')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'review_requests'
              ? 'bg-[#0F2C59] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          Custom Product Review Queue
          {customRequests.filter(r => r.status === 'pending').length > 0 && (
            <span className="bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
              {customRequests.filter(r => r.status === 'pending').length}
            </span>
          )}
        </button>
      </div>

      {/* ========================================================= */}
      {/* 1. MASTER PRODUCTS TABLE */}
      {/* ========================================================= */}
      {activeSubTab === 'catalogue' && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search master items across English, Telugu (బియ్యం), Hindi (चावल), Brand, or Barcode..."
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/20"
              />
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              <select
                value={selectedCategory}
                onChange={e => { setSelectedCategory(e.target.value); setPage(1); }}
                className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700"
              >
                <option value="">All Categories ({categories.length})</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>

              <select
                value={selectedBrand}
                onChange={e => { setSelectedBrand(e.target.value); setPage(1); }}
                className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700"
              >
                <option value="">All Brands ({brands.length})</option>
                {brands.map(b => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAF9] text-[#4E5B56] border-b border-gray-200 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Master Product</th>
                    <th className="py-3 px-4">Category & Subcategory</th>
                    <th className="py-3 px-4">Brand</th>
                    <th className="py-3 px-4">Packaging Variants</th>
                    <th className="py-3 px-4">Multilingual Names</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-gray-400">
                        <div className="animate-spin w-6 h-6 border-2 border-[#0F2C59] border-t-transparent rounded-full mx-auto mb-2" />
                        Loading master catalogue...
                      </td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-gray-400">
                        No master products match your filter criteria.
                      </td>
                    </tr>
                  ) : (
                    products.map(prod => (
                      <tr key={prod.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 relative rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                              <Image
                                src={prod.image_url}
                                alt={prod.name}
                                fill
                                className="object-cover"
                                unoptimized
                              />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900 line-clamp-1">{prod.name}</div>
                              <div className="text-[10px] text-gray-400 font-mono">ID: {prod.id}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-gray-700">
                          <div className="font-semibold">{prod.category}</div>
                          <div className="text-[10px] text-gray-400">{prod.subcategory || 'General'}</div>
                        </td>

                        <td className="py-3 px-4">
                          <span className="font-semibold bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[11px]">
                            {prod.brand || 'Local'}
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {prod.variants?.map((v: any) => (
                              <span
                                key={v.id}
                                className="text-[9px] bg-emerald-50 border border-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded font-bold"
                              >
                                {v.variant_name} (₹{v.default_price})
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          {prod.name_te && (
                            <div className="text-[11px] text-[#086B49] font-medium">{prod.name_te}</div>
                          )}
                          {prod.name_hi && (
                            <div className="text-[11px] text-orange-700 font-medium">{prod.name_hi}</div>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            prod.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {prod.status}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEditModal(prod)}
                              className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                              title="Edit Master Product"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleArchiveProduct(prod.id, prod.name)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              title="Archive Master Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between bg-white px-4 py-3 border-t border-gray-100 text-xs text-gray-500">
              <span>Showing {products.length} of {totalCount} total master items</span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  disabled={page >= Math.ceil(totalCount / 20)}
                  onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. BULK CSV IMPORT SYSTEM */}
      {/* ========================================================= */}
      {activeSubTab === 'csv_import' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-base font-black text-[#0F2C59] flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#159B65]" />
                Bulk CSV Master Product Import
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Upload grocery catalogue spreadsheets with automatic validation, duplicate detection, and schema verification.
              </p>
            </div>

            <a
              href={sampleCsvUrl}
              download="master_catalog_sample_300.csv"
              className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-[#086B49] border border-emerald-200 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download 300+ Sample Template (.csv)
            </a>
          </div>

          {/* Upload Area */}
          <div className="p-8 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50/70 text-center space-y-3">
            <Upload className="w-10 h-10 text-gray-400 mx-auto" />
            <div>
              <label className="inline-block bg-[#0F2C59] hover:bg-[#1E3E62] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs cursor-pointer">
                Select CSV File
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleSelectCsvFile}
                  className="hidden"
                />
              </label>
              {csvFile && (
                <div className="text-xs font-bold text-gray-800 mt-2">
                  Selected: {csvFile.name} ({(csvFile.size / 1024).toFixed(1)} KB)
                </div>
              )}
            </div>
            <p className="text-[11px] text-gray-400">
              Required headers: product_name, category, subcategory, brand, description, english_name, telugu_name, hindi_name, variant_name, quantity, unit, image_url
            </p>

            {csvFile && (
              <div className="flex justify-center gap-2 pt-2">
                <button
                  onClick={handleValidateCsv}
                  disabled={validatingCsv}
                  className="bg-[#159B65] hover:bg-[#086B49] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {validatingCsv ? 'Validating CSV...' : '1. Validate & Preview CSV'}
                </button>
              </div>
            )}
          </div>

          {/* Validation Summary Card */}
          {importSummary && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-gray-50 border border-gray-200 p-3 rounded-xl text-center">
                  <div className="text-lg font-black text-gray-800">{importSummary.total_rows}</div>
                  <div className="text-[10px] font-bold uppercase text-gray-500">Total Rows</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-center">
                  <div className="text-lg font-black text-emerald-700">{importSummary.valid_rows}</div>
                  <div className="text-[10px] font-bold uppercase text-emerald-800">Valid Rows</div>
                </div>
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-center">
                  <div className="text-lg font-black text-amber-700">{importSummary.duplicate_rows}</div>
                  <div className="text-[10px] font-bold uppercase text-amber-800">Duplicate Names</div>
                </div>
                <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-center">
                  <div className="text-lg font-black text-red-700">{importSummary.invalid_rows}</div>
                  <div className="text-[10px] font-bold uppercase text-red-800">Invalid Rows</div>
                </div>
              </div>

              {/* Preview Table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-700 border-b border-gray-200 flex items-center justify-between">
                  <span>Validation Preview (Showing up to 50 rows)</span>
                  <span className="text-[11px] text-gray-500 font-normal">
                    {importSummary.valid_rows - importSummary.duplicate_rows} new products ready to import
                  </span>
                </div>
                <div className="max-h-60 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-100 text-[10px] uppercase font-bold text-gray-600 sticky top-0">
                      <tr>
                        <th className="py-2 px-3">#</th>
                        <th className="py-2 px-3">Product Name</th>
                        <th className="py-2 px-3">Category</th>
                        <th className="py-2 px-3">Brand</th>
                        <th className="py-2 px-3">Variant</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {importSummary.preview.map((row: any) => (
                        <tr key={row.row_number}>
                          <td className="py-2 px-3 text-gray-400">{row.row_number}</td>
                          <td className="py-2 px-3 font-semibold text-gray-900">{row.product_name}</td>
                          <td className="py-2 px-3 text-gray-600">{row.category}</td>
                          <td className="py-2 px-3 text-gray-600">{row.brand}</td>
                          <td className="py-2 px-3 text-gray-600">{row.variant_name}</td>
                          <td className="py-2 px-3">
                            {row.is_duplicate ? (
                              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                Duplicate (Skip)
                              </span>
                            ) : row.is_valid ? (
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                Ready
                              </span>
                            ) : (
                              <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                Error: {row.errors.join(', ')}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Confirm Commit Button */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setImportSummary(null)}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCommitCsv}
                  disabled={committingCsv}
                  className="bg-[#086B49] hover:bg-[#159B65] text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {committingCsv ? 'Importing...' : '2. Confirm & Commit Import to Master Catalogue'}
                </button>
              </div>
            </div>
          )}

          {importSuccessMsg && (
            <div className="p-4 bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
              {importSuccessMsg}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. CUSTOM PRODUCTS REVIEW QUEUE */}
      {/* ========================================================= */}
      {activeSubTab === 'review_requests' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-base font-black text-[#0F2C59]">Shopkeeper Custom Product Submissions</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Review items requested by neighbourhood grocers. Approving a request instantly adds it to the central Master Catalogue and seeds it into the requesting shop&apos;s inventory.
              </p>
            </div>
            <button
              onClick={loadCustomRequests}
              className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 cursor-pointer"
              title="Refresh Queue"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAF9] text-[#4E5B56] border-b border-gray-200 font-bold uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Request ID & Shop</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Category / Brand</th>
                  <th className="py-3 px-4">Unit & Price</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {requestsLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-gray-400">Loading requests...</td>
                  </tr>
                ) : customRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-gray-400">
                      No custom product requests pending review.
                    </td>
                  </tr>
                ) : (
                  customRequests.map(req => (
                    <tr key={req.id} className="hover:bg-gray-50/70">
                      <td className="py-3 px-4">
                        <div className="font-bold text-gray-900">{req.id}</div>
                        <div className="text-[10px] text-gray-500">{req.shop_name || req.shop_id}</div>
                      </td>

                      <td className="py-3 px-4 font-bold text-gray-900">
                        {req.product_name}
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-gray-700 font-semibold">{req.category}</div>
                        <div className="text-[10px] text-gray-400">{req.brand || 'Unbranded'}</div>
                      </td>

                      <td className="py-3 px-4 font-bold text-gray-800">
                        {req.unit} • ₹{req.suggested_price}
                      </td>

                      <td className="py-3 px-4 text-gray-500 max-w-xs text-[11px]">
                        {req.notes || '—'}
                      </td>

                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          req.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : req.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {req.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        {req.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleReviewRequest(req.id, 'approved')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3 h-3" /> Approve
                            </button>
                            <button
                              onClick={() => handleReviewRequest(req.id, 'rejected')}
                              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3 h-3" /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-gray-400">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MASTER PRODUCT MODAL */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-gray-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-black text-[#0F2C59]">
                {editingProduct ? 'Edit Master Product' : 'Create New Master Product'}
              </h3>
              <button
                onClick={() => setShowProductModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Product Name (English) *</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Telugu Name (తెలుగు)</label>
                  <input
                    type="text"
                    placeholder="e.g. బాస్మతి బియ్యం"
                    value={productForm.name_te}
                    onChange={e => setProductForm({ ...productForm, name_te: e.target.value })}
                    className="w-full text-xs p-2.5 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Hindi Name (हिंदी)</label>
                  <input
                    type="text"
                    placeholder="e.g. बासमती चावल"
                    value={productForm.name_hi}
                    onChange={e => setProductForm({ ...productForm, name_hi: e.target.value })}
                    className="w-full text-xs p-2.5 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Category *</label>
                  <select
                    value={productForm.category_id}
                    onChange={e => setProductForm({ ...productForm, category_id: e.target.value })}
                    className="w-full text-xs p-2.5 border border-gray-300 rounded-lg"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Brand *</label>
                  <select
                    value={productForm.brand_id}
                    onChange={e => setProductForm({ ...productForm, brand_id: e.target.value })}
                    className="w-full text-xs p-2.5 border border-gray-300 rounded-lg"
                  >
                    {brands.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Image URL</label>
                <input
                  type="text"
                  value={productForm.image_url}
                  onChange={e => setProductForm({ ...productForm, image_url: e.target.value })}
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Search Aliases (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. biyyam, chawal, rice, sona masoori"
                  value={productForm.search_aliases}
                  onChange={e => setProductForm({ ...productForm, search_aliases: e.target.value })}
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={e => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-[#0F2C59] hover:bg-[#1E3E62] rounded-xl shadow-xs cursor-pointer"
                >
                  {editingProduct ? 'Save Updates' : 'Create Master Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
