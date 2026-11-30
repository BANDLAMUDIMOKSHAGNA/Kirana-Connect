'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../../services/api';

export default function ShopkeeperRegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    owner_name: '',
    shop_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    address: '',
    city: 'Hyderabad',
    category: 'Grocery & General Store'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.shopkeeperRegister({
        owner_name: formData.owner_name,
        shop_name: formData.shop_name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        address: formData.address,
        city: formData.city,
        category: formData.category
      });

      // Save pending registration details to local storage for pending screen display
      if (typeof window !== 'undefined') {
        localStorage.setItem('kc_pending_shop', JSON.stringify({
          shop_id: res.shop_id || 'new_shop',
          shop_name: formData.shop_name,
          owner_name: formData.owner_name,
          email: formData.email,
          phone: formData.phone,
          status: 'pending',
          submitted_at: new Date().toISOString()
        }));
      }

      router.push('/shopkeeper/pending');
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please check your information and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8F6] py-12 px-4 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2 mb-3 hover:opacity-95 transition-opacity">
          <div className="w-12 h-12 relative rounded-xl overflow-hidden border border-[#159B65]/20 shadow-sm bg-white p-1">
            <Image
              src="/images/kirana-logo.jpg"
              alt="Kirana Connect Logo"
              fill
              className="object-contain"
            />
          </div>
          <div className="text-left">
            <div className="text-2xl font-bold tracking-tight text-[#0F2C59] flex items-center">
              Kirana<span className="text-[#FF7A00]">Connect</span>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#159B65] bg-[#159B65]/10 px-2 py-0.5 rounded-full">
              Merchant Partner Registration
            </span>
          </div>
        </Link>
        <h2 className="text-3xl font-extrabold text-[#252B29]">
          Register Your Kirana Store
        </h2>
        <p className="mt-2 text-sm text-[#4E5B56]">
          Bring your neighbourhood store online with voice shopping, instant billing and zero listing fees
        </p>
      </div>

      {/* Registration Form Card */}
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-2xl border border-emerald-100">
          
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
              <span className="text-xl">⚠️</span>
              <div>
                <div className="font-semibold">Registration Issue</div>
                <div className="mt-0.5 text-xs">{error}</div>
              </div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Step 1: Owner & Shop Details */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#086B49] mb-4 pb-1 border-b border-gray-100 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#159B65] text-white flex items-center justify-center text-xs">1</span>
                Store & Owner Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#252B29] mb-1">
                    Owner Full Name *
                  </label>
                  <input
                    type="text"
                    name="owner_name"
                    required
                    value={formData.owner_name}
                    onChange={handleChange}
                    placeholder="e.g. Ramesh Balaji"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252B29] mb-1">
                    Shop / Store Name *
                  </label>
                  <input
                    type="text"
                    name="shop_name"
                    required
                    value={formData.shop_name}
                    onChange={handleChange}
                    placeholder="e.g. Balaji Kirana & General Store"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252B29] mb-1">
                    Shop Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none bg-white"
                  >
                    <option value="Grocery & General Store">Grocery & General Store</option>
                    <option value="Super Bazaar">Super Bazaar</option>
                    <option value="Organic & Staples">Organic & Staples</option>
                    <option value="Dairy & Daily Essentials">Dairy & Daily Essentials</option>
                    <option value="Pooja & Traditional Needs">Pooja & Traditional Needs</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252B29] mb-1">
                    City / Town *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Hyderabad"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Contact & Location */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#086B49] mb-4 pb-1 border-b border-gray-100 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#159B65] text-white flex items-center justify-center text-xs">2</span>
                Contact & Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-[#252B29] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="shop@example.com"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252B29] mb-1">
                    Mobile Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 9440156789"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#252B29] mb-1">
                  Full Store Physical Address *
                </label>
                <textarea
                  name="address"
                  rows={2}
                  required
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="e.g. Shop #4, Pillar 1045, Main Road, Madhapur, Hyderabad - 500081"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                />
              </div>
            </div>

            {/* Step 3: Security & Password */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#086B49] mb-4 pb-1 border-b border-gray-100 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#159B65] text-white flex items-center justify-center text-xs">3</span>
                Security Credentials
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#252B29] mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 pr-10 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-gray-500 hover:text-[#159B65]"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252B29] mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirm_password"
                    required
                    value={formData.confirm_password}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Terms notice */}
            <div className="p-3 bg-gray-50 rounded-xl text-xs text-[#4E5B56] leading-relaxed">
              By submitting this merchant application, you agree to Kirana Connect's Merchant Partner Terms. All applications are reviewed by platform admins within 2 to 4 hours to verify physical store legitimacy before opening customer orders.
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-[#159B65] hover:bg-[#086B49] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#159B65] transition-all disabled:opacity-50 cursor-pointer flex justify-center items-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  'Submit Shop Registration For Approval'
                )}
              </button>
            </div>
          </form>

          {/* Already have an account */}
          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-[#4E5B56]">
              Already registered as a Kirana merchant?{' '}
              <Link
                href="/shopkeeper/login"
                className="font-bold text-[#159B65] hover:text-[#086B49] transition-colors"
              >
                Sign In to Dashboard →
              </Link>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-[#4E5B56] hover:text-[#159B65] transition-colors inline-flex items-center gap-1"
          >
            ← Back to Customer Shopping Website
          </Link>
        </div>
      </div>
    </div>
  );
}
