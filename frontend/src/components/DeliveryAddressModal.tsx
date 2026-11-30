'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth, DeliveryLocation } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  MapPin,
  LocateFixed,
  Home,
  Briefcase,
  Building2,
  Navigation,
  CheckCircle2,
  X,
  Sparkles,
  ArrowRight,
  Compass,
  Store,
  Clock,
  ShieldCheck
} from 'lucide-react';

interface DeliveryAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_ADDRESSES: {
  id: string;
  label: string;
  icon: 'home' | 'work' | 'other';
  address: string;
  town: string;
  pincode: string;
  latitude: number;
  longitude: number;
}[] = [
  {
    id: 'addr_1',
    label: 'Home (Madhapur)',
    icon: 'home',
    address: 'Plot 42, Silicon Valley, Madhapur, Hyderabad - 500081',
    town: 'Madhapur, Hyderabad',
    pincode: '500081',
    latitude: 17.4485,
    longitude: 78.3788
  },
  {
    id: 'addr_2',
    label: 'Office (Jubilee Hills)',
    icon: 'work',
    address: 'Flat 302, Green Towers, Road No 36, Jubilee Hills, Hyderabad - 500033',
    town: 'Jubilee Hills, Hyderabad',
    pincode: '500033',
    latitude: 17.4319,
    longitude: 78.4073
  },
  {
    id: 'addr_3',
    label: 'Arundelpet Residence (Guntur)',
    icon: 'home',
    address: 'Door 12-4, 4th Line, Arundelpet, Guntur - 522002',
    town: 'Arundelpet, Guntur',
    pincode: '522002',
    latitude: 16.3015,
    longitude: 80.4370
  },
  {
    id: 'addr_4',
    label: 'Brodipet (Guntur)',
    icon: 'other',
    address: 'Shop #12, Main Road, Brodipet 4th Line, Guntur - 522002',
    town: 'Brodipet, Guntur',
    pincode: '522002',
    latitude: 16.3052,
    longitude: 80.4412
  },
  {
    id: 'addr_5',
    label: 'KPHB Colony (Kukatpally)',
    icon: 'work',
    address: 'Pillar 142, KPHB Colony, Kukatpally, Hyderabad - 500072',
    town: 'Kukatpally, Hyderabad',
    pincode: '500072',
    latitude: 17.4938,
    longitude: 78.3980
  }
];

export const DeliveryAddressModal: React.FC<DeliveryAddressModalProps> = ({
  isOpen,
  onClose
}) => {
  const { deliveryLocation, setDeliveryLocation, detectLiveLocation } = useAuth();
  const { language, t } = useLanguage();

  const [isLocating, setIsLocating] = useState(false);
  const [customAddress, setCustomAddress] = useState('');
  const [customTown, setCustomTown] = useState('Madhapur, Hyderabad');
  const [customPincode, setCustomPincode] = useState('500081');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleUseGps = async () => {
    setIsLocating(true);
    setSuccessToast(null);

    const result = await detectLiveLocation();
    setIsLocating(false);

    if (result) {
      setSuccessToast(`📍 Real-time address updated to ${result.town}!`);
      setTimeout(() => {
        setSuccessToast(null);
        onClose();
      }, 1500);
    } else {
      setSuccessToast('Could not access GPS location. Please select a saved address.');
      setTimeout(() => setSuccessToast(null), 4000);
    }
  };

  const handleSelectPreset = (preset: (typeof PRESET_ADDRESSES)[0]) => {
    setDeliveryLocation({
      address: preset.address,
      town: preset.town,
      pincode: preset.pincode,
      latitude: preset.latitude,
      longitude: preset.longitude,
      isLiveGps: false,
      label: preset.label
    });
    setSuccessToast(`📍 Delivery address updated to ${preset.label}!`);
    setTimeout(() => {
      setSuccessToast(null);
      onClose();
    }, 1000);
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAddress.trim()) return;

    setDeliveryLocation({
      address: `${customAddress.trim()} - ${customPincode}`,
      town: customTown,
      pincode: customPincode,
      isLiveGps: false,
      label: 'Custom Address'
    });
    setSuccessToast('📍 Custom delivery address saved!');
    setTimeout(() => {
      setSuccessToast(null);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-balloon-in flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-100 bg-gradient-to-r from-emerald-50 via-white to-amber-50/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#086B49] text-white flex items-center justify-center shadow-md">
              <MapPin className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-black text-base text-stone-900 tracking-tight flex items-center gap-2">
                <span>Select Delivery Address</span>
                <span className="bg-emerald-100 text-[#086B49] text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  Real-Time
                </span>
              </h3>
              <p className="text-xs text-stone-500">
                Delivering from nearby neighbourhood Kirana stores within 25 mins
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Active Location Card */}
        <div className="p-5 border-b border-stone-100 bg-[#F4F8F6]/60">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className="relative flex h-3 w-3 mt-1 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#086B49] flex items-center gap-1">
                  <span>Currently Delivering To</span>
                  {deliveryLocation.isLiveGps && (
                    <span className="bg-emerald-600 text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold">
                      GPS Live
                    </span>
                  )}
                </span>
                <p className="text-sm font-extrabold text-stone-900 mt-0.5 leading-snug">
                  {deliveryLocation.address}
                </p>
                <p className="text-xs text-stone-500 mt-0.5 font-medium">
                  {deliveryLocation.town}
                  {deliveryLocation.latitude && deliveryLocation.longitude && (
                    <span className="ml-2 font-mono text-[10px] text-stone-400">
                      [{deliveryLocation.latitude.toFixed(4)}, {deliveryLocation.longitude.toFixed(4)}]
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Toast Notification */}
          {successToast && (
            <div className="mt-3 p-2 bg-emerald-100 border border-emerald-300 rounded-xl text-xs text-emerald-950 font-bold flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{successToast}</span>
            </div>
          )}
        </div>

        {/* Body Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* 1. 1-Click Detect Live GPS Location Button */}
          <div>
            <button
              onClick={handleUseGps}
              disabled={isLocating}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-[#159B65] to-[#086B49] hover:from-[#086B49] hover:to-[#064e34] text-white font-black text-sm rounded-2xl shadow-md transition flex items-center justify-between cursor-pointer active:scale-98 disabled:opacity-75"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                  <LocateFixed className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
                </div>
                <div className="text-left">
                  <span className="block leading-tight">
                    {isLocating ? 'Detecting Live GPS...' : 'Use Current Live Location'}
                  </span>
                  <span className="text-[10px] text-emerald-100 font-normal">
                    High accuracy GPS with real-time reverse street geocoding
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 2. Saved Delivery Addresses */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-stone-500">
                Saved Delivery Addresses
              </h4>
              <Link
                href="/shops"
                onClick={onClose}
                className="text-xs font-bold text-[#159B65] hover:underline flex items-center gap-1"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Open Radar Map</span>
              </Link>
            </div>

            <div className="space-y-2">
              {PRESET_ADDRESSES.map(preset => {
                const isSelected =
                  deliveryLocation.address.includes(preset.pincode) ||
                  deliveryLocation.address.includes(preset.address.split(',')[0]);

                return (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-emerald-50/70 border-[#159B65] ring-2 ring-emerald-500/20'
                        : 'bg-white hover:bg-stone-50 border-stone-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#159B65] text-white'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {preset.icon === 'home' ? (
                          <Home className="w-4 h-4" />
                        ) : preset.icon === 'work' ? (
                          <Briefcase className="w-4 h-4" />
                        ) : (
                          <Building2 className="w-4 h-4" />
                        )}
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-stone-900">
                            {preset.label}
                          </span>
                          {isSelected && (
                            <span className="bg-[#159B65] text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-stone-500 truncate max-w-[280px]">
                          {preset.address}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <button
                        type="button"
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg transition ${
                          isSelected
                            ? 'bg-[#159B65] text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-[#159B65] hover:text-white'
                        }`}
                      >
                        {isSelected ? 'Delivering Here' : 'Select'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Add Custom Address Form */}
          <div className="pt-2 border-t border-stone-100">
            <h4 className="text-xs font-black uppercase tracking-wider text-stone-500 mb-2">
              Or Enter New Street Address
            </h4>
            <form onSubmit={handleSaveCustom} className="space-y-2">
              <input
                type="text"
                placeholder="House / Flat No, Street, Landmark"
                value={customAddress}
                onChange={e => setCustomAddress(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#159B65] focus:ring-2 focus:ring-emerald-500/20"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Town / City"
                  value={customTown}
                  onChange={e => setCustomTown(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#159B65]"
                />
                <input
                  type="text"
                  placeholder="Pincode"
                  value={customPincode}
                  onChange={e => setCustomPincode(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#159B65]"
                />
              </div>
              <button
                type="submit"
                disabled={!customAddress.trim()}
                className="w-full py-2 bg-stone-900 hover:bg-black text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Save & Set as Delivery Address
              </button>
            </form>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-stone-50 border-t border-stone-100 text-center text-[11px] text-stone-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Real-time location synchronised across directory, radar map, and checkout.</span>
        </div>
      </div>
    </div>
  );
};
