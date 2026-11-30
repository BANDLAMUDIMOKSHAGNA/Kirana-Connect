'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth, DeliveryLocation } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { reverseGeocodeCoordinates } from '../services/geocodingService';
import { DeliveryAddressModal } from './DeliveryAddressModal';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  MapPin,
  Navigation,
  Store,
  Clock,
  Star,
  Bike,
  ShieldCheck,
  ChevronRight,
  Layers,
  Crosshair,
  Volume2,
  Sparkles,
  ShoppingBag,
  Info,
  Maximize2,
  LocateFixed,
  Compass,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Edit3
} from 'lucide-react';

export interface RadarShop {
  id: string;
  name: string;
  ownerName?: string;
  phone?: string;
  address: string;
  town?: string;
  distance: number;
  distanceText?: string;
  deliveryTime: string;
  rating: number;
  ratingCount?: number;
  status: 'Open' | 'Closed';
  minOrder?: number;
  deliveryFee?: number;
  freeDeliveryAbove?: number;
  image?: string;
  badge?: string;
  approved?: boolean;
  description?: string;
  latitude?: number;
  longitude?: number;
  coordinates?: [number, number]; // [lng, lat] or [lat, lng]
}

interface HyperlocalRadarMapProps {
  shops: RadarShop[];
  selectedShopId?: string | null;
  onSelectShop?: (shop: RadarShop) => void;
  className?: string;
  initialRadius?: number; // in kilometers
}

// Preset real town centers [lng, lat] for MapLibre
const TOWN_COORDINATES_MAPLIBRE: Record<string, [number, number]> = {
  'madhapur': [78.3788, 17.4485],
  'hyderabad': [78.3788, 17.4485],
  'jubilee hills': [78.4073, 17.4319],
  'kukatpally': [78.3980, 17.4938],
  'guntur': [80.4412, 16.3052],
  'brodipet': [80.4412, 16.3052],
  'arundelpet': [80.4370, 16.3015],
  'pattabhipuram': [80.4520, 16.2950]
};

// Known verified coordinates for database shops [lng, lat]
const KNOWN_SHOP_COORDINATES: Record<string, [number, number]> = {
  'shop-01': [80.4412, 16.3052], // Brodipet 4th Line, Guntur
  'shop_1': [80.4412, 16.3052],
  'shop-02': [80.4370, 16.3015], // Arundelpet 2nd Lane, Guntur
  'shop_2': [80.4370, 16.3015],
  'shop-03': [80.4520, 16.2950], // Pattabhipuram / Kothapet, Guntur
  'shop_3': [80.4520, 16.2950],
  'shop-04': [78.3795, 17.4492], // Metro Pillar 1045, Madhapur, Hyderabad
  'shop_4': [78.3980, 17.4938], // KPHB Colony, Kukatpally, Hyderabad
  'shop-05': [78.4073, 17.4319], // Road 36, Jubilee Hills, Hyderabad
  'shop-06': [78.3840, 17.4520], // Ayyappa Society Main Road, Madhapur, Hyderabad
};

// OpenFreeMap vector tile styles (Free, no API key, zero cost)
const OPENFREEMAP_STYLES = {
  bright: 'https://tiles.openfreemap.org/styles/bright',
  liberty: 'https://tiles.openfreemap.org/styles/liberty',
  positron: 'https://tiles.openfreemap.org/styles/positron'
};

// Haversine formula to calculate distance in km
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Helper to generate GeoJSON polygon circle for radar radius
function createGeoJSONCircle(center: [number, number], radiusInKm: number, points: number = 64) {
  const [lng, lat] = center;
  const ret: [number, number][] = [];
  const distanceX = radiusInKm / (111.32 * Math.cos((lat * Math.PI) / 180));
  const distanceY = radiusInKm / 110.574;

  for (let i = 0; i < points; i++) {
    const theta = (i / points) * (2 * Math.PI);
    const x = distanceX * Math.cos(theta);
    const y = distanceY * Math.sin(theta);
    ret.push([lng + x, lat + y]);
  }
  ret.push(ret[0]);

  return {
    type: 'Feature' as const,
    geometry: {
      type: 'Polygon' as const,
      coordinates: [ret]
    },
    properties: {}
  };
}

export const HyperlocalRadarMap: React.FC<HyperlocalRadarMapProps> = ({
  shops,
  selectedShopId,
  onSelectShop,
  className = '',
  initialRadius = 2.5
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const maplibreglRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const userMarkerRef = useRef<any>(null);
  const riderMarkersRef = useRef<any[]>([]);

  const { user, deliveryLocation, setDeliveryLocation, detectLiveLocation } = useAuth();
  const { language, t } = useLanguage();

  const [activeRadius, setActiveRadius] = useState<number>(initialRadius);
  const [activeShop, setActiveShop] = useState<RadarShop | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapStyle, setMapStyle] = useState<'bright' | 'liberty'>('bright');
  const [radarFilter, setRadarFilter] = useState<'all' | 'open' | 'speed'>('all');
  const [locating, setLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  // Resolve current delivery center [lng, lat]
  const userTown = (deliveryLocation?.town || user?.town || 'Madhapur, Hyderabad').toLowerCase();
  const defaultTownCoords: [number, number] = userTown.includes('guntur')
    ? TOWN_COORDINATES_MAPLIBRE['guntur']
    : userTown.includes('jubilee')
    ? TOWN_COORDINATES_MAPLIBRE['jubilee hills']
    : TOWN_COORDINATES_MAPLIBRE['madhapur'];

  const currentCenter: [number, number] =
    deliveryLocation?.longitude && deliveryLocation?.latitude
      ? [deliveryLocation.longitude, deliveryLocation.latitude]
      : defaultTownCoords;

  // Initialize or update active shop
  useEffect(() => {
    if (selectedShopId) {
      const found = shops.find(s => s.id === selectedShopId);
      if (found) setActiveShop(found);
    } else if (shops.length > 0 && !activeShop) {
      setActiveShop(shops[0]);
    }
  }, [selectedShopId, shops]);

  // Resolve exact coordinates for a shop [lng, lat]
  const getShopLngLat = useCallback((shop: RadarShop): [number, number] => {
    if (shop.longitude !== undefined && shop.latitude !== undefined) {
      return [shop.longitude, shop.latitude];
    }
    if (shop.coordinates && shop.coordinates.length === 2) {
      if (shop.coordinates[0] > 50) {
        return [shop.coordinates[0], shop.coordinates[1]];
      } else {
        return [shop.coordinates[1], shop.coordinates[0]];
      }
    }
    const known = KNOWN_SHOP_COORDINATES[shop.id];
    if (known) return known;

    // Fallback to town center with deterministic slight offset
    const hash = shop.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const offsetLng = ((hash % 17) - 8) * 0.0018;
    const offsetLat = (((hash * 3) % 17) - 8) * 0.0018;
    return [currentCenter[0] + offsetLng, currentCenter[1] + offsetLat];
  }, [currentCenter]);

  // Client-side MapLibre GL JS initialization with OpenFreeMap tiles
  useEffect(() => {
    let isMounted = true;

    const initMapLibre = async () => {
      if (typeof window === 'undefined' || !mapContainerRef.current) return;

      try {
        const maplibregl: any = await import('maplibre-gl');
        maplibreglRef.current = maplibregl;

        if (typeof maplibregl.setWorkerUrl === 'function') {
          maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs');
        }

        // Clean up previous instance
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        const map = new maplibregl.Map({
          container: mapContainerRef.current,
          style: OPENFREEMAP_STYLES[mapStyle],
          center: currentCenter,
          zoom: 13.5,
          pitch: 25,
          attributionControl: false
        });

        // Add standard controls
        map.addControl(
          new maplibregl.NavigationControl({
            showCompass: true,
            visualizePitch: true
          }),
          'top-right'
        );

        map.addControl(
          new maplibregl.ScaleControl({
            maxWidth: 100,
            unit: 'metric'
          }),
          'bottom-left'
        );

        map.addControl(
          new maplibregl.AttributionControl({
            compact: true,
            customAttribution:
              '© <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
          }),
          'bottom-right'
        );

        // Click map canvas to set delivery location in real-time
        map.on('click', async (e: any) => {
          // If clicked directly on map canvas and not on marker
          if (e.originalEvent?.target?.classList?.contains('maplibregl-canvas')) {
            const { lng, lat } = e.lngLat;
            setGeoNotice('Reverse-geocoding delivery pin in real time...');
            try {
              const geocoded = await reverseGeocodeCoordinates(lat, lng);
              setDeliveryLocation({
                address: geocoded.formattedAddress,
                town: geocoded.town,
                area: geocoded.area,
                pincode: geocoded.pincode,
                latitude: lat,
                longitude: lng,
                isLiveGps: true,
                label: 'Pin on Map'
              });
              setGeoNotice(`📍 Delivering to: ${geocoded.formattedAddress}`);
              updateUserMarker(map, maplibregl, [lng, lat], geocoded.formattedAddress);
              setTimeout(() => setGeoNotice(null), 5000);
            } catch {
              setGeoNotice('Updated delivery location pin.');
              setTimeout(() => setGeoNotice(null), 3000);
            }
          }
        });

        map.on('load', () => {
          if (!isMounted) return;
          mapInstanceRef.current = map;
          setMapLoaded(true);

          // Add Radar Scanning Zone Circle Source and Layer
          const circleGeoJSON = createGeoJSONCircle(currentCenter, activeRadius);
          map.addSource('radar-radius-source', {
            type: 'geojson',
            data: circleGeoJSON
          });

          map.addLayer({
            id: 'radar-radius-fill',
            type: 'fill',
            source: 'radar-radius-source',
            paint: {
              'fill-color': '#159B65',
              'fill-opacity': 0.12
            }
          });

          map.addLayer({
            id: 'radar-radius-line',
            type: 'line',
            source: 'radar-radius-source',
            paint: {
              'line-color': '#086B49',
              'line-width': 2,
              'line-dasharray': [3, 2],
              'line-opacity': 0.8
            }
          });

          // Add User Location Marker
          updateUserMarker(map, maplibregl, currentCenter, deliveryLocation?.address);

          // Add Store Markers
          renderStoreMarkers(map, maplibregl);

          // Add Moving Delivery Riders
          initDeliveryRiders(map, maplibregl, currentCenter);
        });
      } catch (err) {
        console.error('Failed to initialize MapLibre GL map with OpenFreeMap:', err);
      }
    };

    initMapLibre();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      markersRef.current = [];
      riderMarkersRef.current = [];
    };
  }, [mapStyle]);

  // Update User Marker
  const updateUserMarker = (
    map: any,
    maplibregl: any,
    center: [number, number],
    customAddress?: string
  ) => {
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const homeEl = document.createElement('div');
    homeEl.className = 'maplibregl-marker customer-home-marker relative flex items-center justify-center cursor-pointer';
    const isLive = deliveryLocation?.isLiveGps;
    const labelText = isLive ? 'GPS Live' : deliveryLocation?.label || 'Delivering Here';

    homeEl.innerHTML = `
      <div class="relative group">
        <span class="absolute -inset-3 rounded-full bg-emerald-500/25 animate-ping opacity-75"></span>
        <span class="absolute -inset-1.5 rounded-full bg-emerald-500/40"></span>
        <div class="relative w-10 h-10 rounded-full bg-[#086B49] text-white flex items-center justify-center font-bold text-base shadow-lg border-2 border-white ring-2 ring-emerald-500/50">
          📍
        </div>
        <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-stone-900 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md border border-emerald-400">
          Delivering Here (${labelText})
        </div>
      </div>
    `;

    userMarkerRef.current = new maplibregl.Marker({ element: homeEl, anchor: 'center' })
      .setLngLat(center)
      .addTo(map);
  };

  // Render or update Store Markers
  const renderStoreMarkers = useCallback((map: any, maplibregl: any) => {
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const visibleShops = shops.filter(shop => {
      if (radarFilter === 'open') return shop.status === 'Open';
      if (radarFilter === 'speed') return shop.deliveryTime.includes('15') || shop.deliveryTime.includes('20');
      return true;
    });

    visibleShops.forEach(shop => {
      const shopCoords = getShopLngLat(shop);
      const isSelected = activeShop?.id === shop.id;

      // Dynamic Haversine distance from delivering-to location
      const computedDistance = calculateDistanceKm(
        currentCenter[1],
        currentCenter[0],
        shopCoords[1],
        shopCoords[0]
      );

      const markerEl = document.createElement('div');
      markerEl.className = 'maplibregl-marker kirana-store-marker relative cursor-pointer transition-transform duration-200 hover:scale-110 group';
      markerEl.style.zIndex = isSelected ? '20' : '10';

      markerEl.innerHTML = `
        <div class="relative flex flex-col items-center">
          <div class="px-2 py-0.5 mb-1 rounded-full text-[10px] font-black tracking-tight whitespace-nowrap shadow-md border transition-all ${
            isSelected
              ? 'bg-[#FF7A00] text-white border-white ring-2 ring-[#FF7A00]'
              : 'bg-white text-stone-900 border-stone-200 hover:border-emerald-500'
          }">
            <span class="mr-1">⚡ ${shop.deliveryTime}</span>
            <span class="font-bold text-stone-500">${shop.name.split(' ')[0]}</span>
          </div>

          <div class="relative w-9 h-9 rounded-2xl flex items-center justify-center text-lg shadow-xl border-2 transition-all ${
            shop.status === 'Open'
              ? 'bg-gradient-to-br from-[#159B65] to-[#086B49] text-white border-white ring-2 ring-emerald-500/40'
              : 'bg-stone-500 text-stone-200 border-white opacity-85'
          } ${isSelected ? 'scale-115 ring-4 ring-[#FF7A00]' : ''}">
            🏪
            ${
              shop.status === 'Open'
                ? '<span class="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full"></span>'
                : '<span class="absolute -top-1 -right-1 w-3 h-3 bg-stone-400 border-2 border-white rounded-full"></span>'
            }
          </div>

          <div class="w-1.5 h-1.5 bg-stone-800 rounded-full mt-0.5 shadow-sm"></div>
        </div>
      `;

      markerEl.addEventListener('click', () => {
        setActiveShop(shop);
        if (onSelectShop) onSelectShop(shop);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo({
            center: shopCoords,
            zoom: 15,
            duration: 1000
          });
        }
      });

      const marker = new maplibregl.Marker({ element: markerEl, anchor: 'bottom' })
        .setLngLat(shopCoords)
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [shops, radarFilter, activeShop, currentCenter, getShopLngLat, onSelectShop]);

  // Update store markers whenever filter, shops or selection changes
  useEffect(() => {
    if (mapLoaded && mapInstanceRef.current && maplibreglRef.current) {
      renderStoreMarkers(mapInstanceRef.current, maplibreglRef.current);
    }
  }, [mapLoaded, radarFilter, activeShop, shops, renderStoreMarkers]);

  // Update Radar Circle & Center marker when radius or delivery location changes
  useEffect(() => {
    if (mapLoaded && mapInstanceRef.current) {
      const source = mapInstanceRef.current.getSource('radar-radius-source');
      if (source) {
        const circleGeoJSON = createGeoJSONCircle(currentCenter, activeRadius);
        source.setData(circleGeoJSON);
      }
      if (maplibreglRef.current) {
        updateUserMarker(mapInstanceRef.current, maplibreglRef.current, currentCenter, deliveryLocation?.address);
      }
    }
  }, [activeRadius, currentCenter, mapLoaded, deliveryLocation?.address]);

  // Simulated Delivery Riders
  const initDeliveryRiders = (map: any, maplibregl: any, center: [number, number]) => {
    riderMarkersRef.current.forEach(m => m.remove());
    riderMarkersRef.current = [];

    const riderOffsets = [
      { lng: 0.004, lat: 0.003, name: 'Rider Naveen (Sri Lakshmi)' },
      { lng: -0.005, lat: -0.004, name: 'Rider Suresh (Balaji)' },
      { lng: 0.007, lat: -0.003, name: 'Rider Shiva (Sai Ram)' },
      { lng: -0.003, lat: 0.005, name: 'Rider Anand (Fast Dispatch)' }
    ];

    riderOffsets.forEach((offset, idx) => {
      const riderEl = document.createElement('div');
      riderEl.className = 'maplibregl-marker delivery-rider-marker relative flex items-center justify-center cursor-pointer transition-transform';
      riderEl.innerHTML = `
        <div class="relative group">
          <div class="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center text-sm shadow-lg border-2 border-white ring-2 ring-amber-400 animate-pulse">
            🛵
          </div>
          <div class="hidden group-hover:block absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-stone-900 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-lg border border-amber-400 z-30">
            ${offset.name}
          </div>
        </div>
      `;

      const riderPos: [number, number] = [center[0] + offset.lng, center[1] + offset.lat];
      const riderMarker = new maplibregl.Marker({ element: riderEl, anchor: 'center' })
        .setLngLat(riderPos)
        .addTo(map);

      riderMarkersRef.current.push(riderMarker);

      let step = 0;
      const interval = setInterval(() => {
        if (!mapInstanceRef.current) {
          clearInterval(interval);
          return;
        }
        step += 0.05;
        const deltaLng = Math.sin(step + idx) * 0.0004;
        const deltaLat = Math.cos(step + idx) * 0.0004;
        riderMarker.setLngLat([riderPos[0] + deltaLng, riderPos[1] + deltaLat]);
      }, 1200 + idx * 300);
    });
  };

  // 1-Click Detect Live GPS Location and Reverse Geocode
  const handleDetectLocation = async () => {
    setLocating(true);
    setGeoNotice('Acquiring high-accuracy GPS coordinates & resolving street address...');

    const result = await detectLiveLocation();
    setLocating(false);

    if (result && result.latitude && result.longitude) {
      const coords: [number, number] = [result.longitude, result.latitude];
      setGeoNotice(`📍 Delivering to: ${result.address}`);

      if (mapInstanceRef.current && maplibreglRef.current) {
        mapInstanceRef.current.flyTo({
          center: coords,
          zoom: 14.8,
          duration: 1500
        });
        updateUserMarker(mapInstanceRef.current, maplibreglRef.current, coords, result.address);
      }

      setTimeout(() => setGeoNotice(null), 6000);
    } else {
      setGeoNotice('Could not retrieve GPS location. You can click on the map to set your address.');
      setTimeout(() => setGeoNotice(null), 5000);
    }
  };

  // Reset View to fit all stores + delivery location
  const handleResetView = () => {
    if (!mapInstanceRef.current || !maplibreglRef.current) return;

    if (shops.length === 0) {
      mapInstanceRef.current.flyTo({ center: currentCenter, zoom: 13.5, duration: 1000 });
      return;
    }

    const bounds = new maplibreglRef.current.LngLatBounds();
    bounds.extend(currentCenter);
    shops.forEach(s => {
      bounds.extend(getShopLngLat(s));
    });

    mapInstanceRef.current.fitBounds(bounds, {
      padding: 60,
      maxZoom: 15,
      duration: 1200
    });
  };

  return (
    <>
      <div className={`bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm flex flex-col ${className}`}>
        {/* Top Header & Interactive Radar Toolbar */}
        <div className="p-4 sm:p-5 border-b border-stone-100 bg-gradient-to-r from-emerald-50/60 via-white to-amber-50/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <span className="w-3.5 h-3.5 rounded-full bg-[#159B65] flex items-center justify-center animate-ping absolute -top-0.5 -left-0.5 opacity-75"></span>
                <div className="w-8 h-8 rounded-xl bg-[#086B49] text-white flex items-center justify-center shadow-md">
                  <Store className="w-4 h-4 text-emerald-300" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-base text-stone-900 tracking-tight flex items-center gap-1.5">
                    <span>Hyperlocal Delivery Radar</span>
                    <span className="bg-emerald-100 text-[#086B49] text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                      Real-Time
                    </span>
                  </h3>
                </div>
                <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-[#159B65]" />
                  <span className="font-semibold text-stone-700">
                    {deliveryLocation?.isLiveGps ? 'Live GPS Sync' : 'Real-Time Dispatch'}
                  </span>
                  <span>• 0 API Costs • OpenStreetMap</span>
                </p>
              </div>
            </div>

            {/* Action Toolbar: Detect Location, Change Address, Fit View, Style Switcher */}
            <div className="flex items-center flex-wrap gap-2">
              {/* Geolocation Button */}
              <button
                onClick={handleDetectLocation}
                disabled={locating}
                className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition cursor-pointer flex items-center gap-1.5 border shadow-2xs ${
                  locating
                    ? 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
                    : deliveryLocation?.isLiveGps
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-white text-stone-700 hover:bg-emerald-50 hover:text-[#086B49] border-stone-200'
                }`}
                title="Detect your current location using browser geolocation"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                <span>{locating ? 'Locating...' : deliveryLocation?.isLiveGps ? 'GPS Active' : 'Locate Me'}</span>
              </button>

              {/* Change Address Modal Trigger */}
              <button
                onClick={() => setShowAddressModal(true)}
                className="px-2.5 py-1.5 bg-[#EAF7F0] hover:bg-emerald-100 text-[#086B49] border border-emerald-200 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1"
                title="Change or select delivery address"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Change Address</span>
              </button>

              {/* Fit All Stores Button */}
              <button
                onClick={handleResetView}
                className="px-2.5 py-1.5 bg-white text-stone-700 hover:bg-stone-50 border border-stone-200 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1"
                title="Fit all stores in view"
              >
                <Compass className="w-3.5 h-3.5 text-stone-500" />
                <span className="hidden sm:inline">Fit All</span>
              </button>

              {/* Tile Style Switcher */}
              <div className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200 text-[11px] font-bold">
                <button
                  onClick={() => setMapStyle('bright')}
                  className={`px-2 py-1 rounded-lg transition cursor-pointer ${
                    mapStyle === 'bright' ? 'bg-white text-stone-900 shadow-2xs font-black' : 'text-stone-500'
                  }`}
                  title="OpenFreeMap Bright Style"
                >
                  Bright
                </button>
                <button
                  onClick={() => setMapStyle('liberty')}
                  className={`px-2 py-1 rounded-lg transition cursor-pointer ${
                    mapStyle === 'liberty' ? 'bg-white text-stone-900 shadow-2xs font-black' : 'text-stone-500'
                  }`}
                  title="OpenFreeMap Liberty Style"
                >
                  Liberty
                </button>
              </div>
            </div>
          </div>

          {/* REAL-TIME DELIVERING TO ADDRESS BANNER */}
          <div className="mt-3 p-2.5 bg-white rounded-2xl border border-emerald-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start sm:items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 mt-1 sm:mt-0 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
              </span>
              <div className="text-xs">
                <span className="font-bold text-stone-500 uppercase tracking-wider text-[10px] mr-1.5">
                  Delivering to:
                </span>
                <span className="font-black text-stone-900">
                  {deliveryLocation?.address || user?.address || 'Madhapur, Hyderabad'}
                </span>
                {deliveryLocation?.isLiveGps && (
                  <span className="ml-1.5 bg-emerald-100 text-[#086B49] text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">
                    Live GPS
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] text-stone-500 hidden md:inline">
                Click map to move pin
              </span>
              <button
                onClick={() => setShowAddressModal(true)}
                className="text-xs text-[#159B65] hover:text-[#086B49] font-bold hover:underline cursor-pointer"
              >
                Edit
              </button>
            </div>
          </div>

          {/* Geolocation Feedback Notice */}
          {geoNotice && (
            <div className="mt-2.5 p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="font-semibold">{geoNotice}</span>
            </div>
          )}

          {/* Radius & Store Filter Presets */}
          <div className="mt-3 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2.5">
            {/* Radar Scanning Radius Presets */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-stone-500 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1">
                <Crosshair className="w-3 h-3 text-[#159B65]" />
                <span>Scan Radius:</span>
              </span>
              {[1.0, 2.5, 5.0].map(rad => (
                <button
                  key={rad}
                  onClick={() => setActiveRadius(rad)}
                  className={`px-2.5 py-0.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    activeRadius === rad
                      ? 'bg-[#086B49] text-white shadow-2xs ring-2 ring-emerald-500/30'
                      : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                  }`}
                >
                  {rad} km
                </button>
              ))}
            </div>

            {/* Quick Filter Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setRadarFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer ${
                  radarFilter === 'all'
                    ? 'bg-[#159B65] text-white shadow-2xs'
                    : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                All ({shops.length})
              </button>
              <button
                onClick={() => setRadarFilter('open')}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer flex items-center gap-1 ${
                  radarFilter === 'open'
                    ? 'bg-[#159B65] text-white shadow-2xs'
                    : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Open Now</span>
              </button>
              <button
                onClick={() => setRadarFilter('speed')}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer flex items-center gap-1 ${
                  radarFilter === 'speed'
                    ? 'bg-[#159B65] text-white shadow-2xs'
                    : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                <span>⚡ &lt; 20 Mins</span>
              </button>
            </div>
          </div>
        </div>

        {/* Map Canvas Area */}
        <div className="relative w-full h-[420px] sm:h-[480px] bg-emerald-50/20">
          <div ref={mapContainerRef} className="w-full h-full z-10" />

          {/* Selected Store Floating Drawer Card Overlay */}
          {activeShop && (
            <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:max-w-sm z-30 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-emerald-200 animate-balloon-in">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-stone-100 overflow-hidden relative shrink-0 border border-stone-200">
                    <img
                      src={activeShop.image || 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=300'}
                      alt={activeShop.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-black text-sm text-stone-900 leading-tight">
                        {activeShop.name}
                      </h4>
                      {activeShop.status === 'Open' ? (
                        <span className="bg-emerald-100 text-[#086B49] text-[9px] font-black px-1.5 py-0.2 rounded-full">
                          Open
                        </span>
                      ) : (
                        <span className="bg-stone-100 text-stone-600 text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                          Closed
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5 truncate max-w-[210px]">
                      📍 {activeShop.address}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-600">
                      <span className="font-bold text-emerald-800 flex items-center gap-0.5">
                        ★ {activeShop.rating}
                      </span>
                      <span>•</span>
                      <span className="font-mono font-bold text-stone-700">
                        {`${calculateDistanceKm(
                          currentCenter[1],
                          currentCenter[0],
                          getShopLngLat(activeShop)[1],
                          getShopLngLat(activeShop)[0]
                        )} km`}
                      </span>
                      <span>•</span>
                      <span className="text-[#086B49] font-bold">🚀 {activeShop.deliveryTime}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center gap-2">
                <Link
                  href={`/shops/${activeShop.id}`}
                  className="flex-1 py-2 px-3 bg-[#159B65] hover:bg-[#086B49] text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1 active:scale-95"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Visit Store</span>
                </Link>
                <Link
                  href="/voice"
                  className="py-2 px-3 bg-[#EAF7F0] hover:bg-[#159B65] text-[#086B49] hover:text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1"
                  title="Order by Voice from this store"
                >
                  <Volume2 className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Voice Order</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Real-Time Delivery Address Modal */}
      <DeliveryAddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
      />
    </>
  );
};
