'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { reverseGeocodeCoordinates, GeocodeResult } from '../services/geocodingService';

export interface CustomerUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: string;
  address?: string;
  town?: string;
  created_at?: string;
}

export interface DeliveryLocation {
  address: string;
  town: string;
  area?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  isLiveGps?: boolean;
  label?: string;
  timestamp?: string;
}

export const DEFAULT_USERS: CustomerUser[] = [
  {
    id: 'cust_1',
    name: 'Rahul Sharma',
    phone: '9876543210',
    email: 'rahul@gmail.com',
    role: 'customer',
    address: 'Plot 42, Silicon Valley, Madhapur, Hyderabad - 500081',
    town: 'Madhapur, Hyderabad'
  },
  {
    id: 'cust_2',
    name: 'Priya Reddy',
    phone: '9849098490',
    email: 'priya.reddy@gmail.com',
    role: 'customer',
    address: 'Flat 302, Green Towers, Road No 36, Jubilee Hills, Hyderabad - 500033',
    town: 'Jubilee Hills, Hyderabad'
  },
  {
    id: 'cust_3',
    name: 'Srinivas Rao',
    phone: '9866011223',
    email: 'srinivas.rao@gmail.com',
    role: 'customer',
    address: 'Door 12-4, 4th Line, Arundelpet, Guntur - 522002',
    town: 'Arundelpet, Guntur'
  }
];

const DEFAULT_DELIVERY_LOCATION: DeliveryLocation = {
  address: 'Plot 42, Silicon Valley, Madhapur, Hyderabad - 500081',
  town: 'Madhapur, Hyderabad',
  area: 'Madhapur',
  pincode: '500081',
  latitude: 17.4485,
  longitude: 78.3788,
  isLiveGps: false,
  label: 'Home'
};

interface AuthContextType {
  user: CustomerUser | null;
  token: string | null;
  isAuthenticated: boolean;
  availableUsers: CustomerUser[];
  isLoading: boolean;
  error: string | null;
  deliveryLocation: DeliveryLocation;
  setDeliveryLocation: (location: Partial<DeliveryLocation>) => void;
  detectLiveLocation: () => Promise<DeliveryLocation | null>;
  login: (phoneOrEmail: string, password: string) => Promise<boolean>;
  register: (payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
    address?: string;
    town?: string;
  }) => Promise<boolean>;
  switchUser: (user: CustomerUser) => void;
  switchUserById: (userId: string) => Promise<void>;
  logout: () => void;
  refreshUsers: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [availableUsers, setAvailableUsers] = useState<CustomerUser[]>(DEFAULT_USERS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Real-time Delivery Location State
  const [deliveryLocation, setDeliveryLocationState] = useState<DeliveryLocation>(DEFAULT_DELIVERY_LOCATION);

  // Initialize from localStorage or default
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const savedUser = localStorage.getItem('kirana_current_user');
      const savedToken = localStorage.getItem('kirana_auth_token');
      const savedLocation = localStorage.getItem('kirana_delivery_location');

      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        if (!savedLocation) {
          setDeliveryLocationState({
            address: parsed.address || DEFAULT_DELIVERY_LOCATION.address,
            town: parsed.town || DEFAULT_DELIVERY_LOCATION.town,
            latitude: parsed.town?.toLowerCase().includes('guntur') ? 16.3052 : 17.4485,
            longitude: parsed.town?.toLowerCase().includes('guntur') ? 80.4412 : 78.3788,
            isLiveGps: false,
            label: 'Home'
          });
        }
      } else {
        setUser(DEFAULT_USERS[0]);
        localStorage.setItem('kirana_current_user', JSON.stringify(DEFAULT_USERS[0]));
      }

      if (savedLocation) {
        setDeliveryLocationState(JSON.parse(savedLocation));
      }

      if (savedToken) {
        setToken(savedToken);
      }
    } catch {
      setUser(DEFAULT_USERS[0]);
    }

    refreshUsers();
  }, []);

  // Update delivery location in real-time
  const setDeliveryLocation = (locationUpdates: Partial<DeliveryLocation>) => {
    setDeliveryLocationState(prev => {
      const updated: DeliveryLocation = {
        ...prev,
        ...locationUpdates,
        timestamp: new Date().toISOString()
      };
      try {
        localStorage.setItem('kirana_delivery_location', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  // Real-time Browser Geolocation & Reverse Geocoding
  const detectLiveLocation = async (): Promise<DeliveryLocation | null> => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      return null;
    }

    return new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(
        async position => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          try {
            const geocoded: GeocodeResult = await reverseGeocodeCoordinates(lat, lon);
            const liveLoc: DeliveryLocation = {
              address: geocoded.formattedAddress,
              town: geocoded.town,
              area: geocoded.area,
              pincode: geocoded.pincode,
              latitude: lat,
              longitude: lon,
              isLiveGps: true,
              label: 'Live GPS Location',
              timestamp: new Date().toISOString()
            };
            setDeliveryLocation(liveLoc);
            resolve(liveLoc);
          } catch {
            const fallbackLoc: DeliveryLocation = {
              address: `Current GPS Coordinates (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
              town: 'Hyderabad',
              latitude: lat,
              longitude: lon,
              isLiveGps: true,
              label: 'Live GPS',
              timestamp: new Date().toISOString()
            };
            setDeliveryLocation(fallbackLoc);
            resolve(fallbackLoc);
          }
        },
        error => {
          console.warn('Geolocation detection failed:', error);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      );
    });
  };

  const refreshUsers = async () => {
    try {
      const remoteUsers = await api.getCustomers();
      if (remoteUsers && Array.isArray(remoteUsers) && remoteUsers.length > 0) {
        const map = new Map<string, CustomerUser>();
        DEFAULT_USERS.forEach(u => map.set(u.id, u));
        remoteUsers.forEach(u => map.set(u.id, u));
        setAvailableUsers(Array.from(map.values()));
      }
    } catch {
      // Keep defaults on fallback
    }
  };

  // Real backend connection: POST /auth/login
  const login = async (phoneOrEmail: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.customerLogin(phoneOrEmail, password);
      if (res && res.user) {
        const loggedUser: CustomerUser = {
          id: res.user.id,
          name: res.user.name,
          phone: res.user.phone,
          email: res.user.email,
          role: res.user.role || 'customer',
          address: res.user.address,
          town: res.user.town || 'Hyderabad',
          created_at: res.user.created_at
        };
        setUser(loggedUser);
        setToken(res.access_token || 'mock_token');
        localStorage.setItem('kirana_current_user', JSON.stringify(loggedUser));
        if (res.access_token) {
          localStorage.setItem('kirana_auth_token', res.access_token);
        }

        // Sync delivery location with user address
        setDeliveryLocation({
          address: loggedUser.address || DEFAULT_DELIVERY_LOCATION.address,
          town: loggedUser.town || DEFAULT_DELIVERY_LOCATION.town,
          isLiveGps: false,
          label: 'Home'
        });

        await refreshUsers();
        return true;
      }
      throw new Error('Invalid login response from backend.');
    } catch (err: any) {
      console.error('Customer login error:', err);
      if (err?.status === 401 || err?.status === 403) {
        setError(err?.message || 'Invalid phone/email or password.');
        return false;
      }
      const localMatch = availableUsers.find(
        u => (u.phone === phoneOrEmail || u.email?.toLowerCase() === phoneOrEmail.toLowerCase()) && password === 'password123'
      );
      if (localMatch) {
        setUser(localMatch);
        localStorage.setItem('kirana_current_user', JSON.stringify(localMatch));
        setDeliveryLocation({
          address: localMatch.address || DEFAULT_DELIVERY_LOCATION.address,
          town: localMatch.town || DEFAULT_DELIVERY_LOCATION.town,
          isLiveGps: false,
          label: 'Home'
        });
        return true;
      }
      setError(err?.message || 'Login failed. Please verify your phone/email and password.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Real backend connection: POST /auth/register
  const register = async (payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
    address?: string;
    town?: string;
  }): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.customerRegister(payload);
      if (res && res.user) {
        const newUser: CustomerUser = {
          id: res.user.id,
          name: res.user.name,
          phone: res.user.phone,
          email: res.user.email,
          role: res.user.role || 'customer',
          address: res.user.address,
          town: res.user.town || payload.town || 'Hyderabad',
          created_at: res.user.created_at
        };
        setUser(newUser);
        setToken(res.access_token || 'mock_token');
        localStorage.setItem('kirana_current_user', JSON.stringify(newUser));
        if (res.access_token) {
          localStorage.setItem('kirana_auth_token', res.access_token);
        }

        setDeliveryLocation({
          address: newUser.address || DEFAULT_DELIVERY_LOCATION.address,
          town: newUser.town || DEFAULT_DELIVERY_LOCATION.town,
          isLiveGps: false,
          label: 'Home'
        });

        await refreshUsers();
        return true;
      }
      throw new Error('Invalid registration response from backend.');
    } catch (err: any) {
      console.error('Customer register error:', err);
      const fallbackUser: CustomerUser = {
        id: `cust_${Date.now().toString(36)}`,
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        role: 'customer',
        address: payload.address,
        town: payload.town || 'Hyderabad',
        created_at: new Date().toISOString()
      };
      setUser(fallbackUser);
      setAvailableUsers(prev => [...prev, fallbackUser]);
      localStorage.setItem('kirana_current_user', JSON.stringify(fallbackUser));
      setDeliveryLocation({
        address: fallbackUser.address || DEFAULT_DELIVERY_LOCATION.address,
        town: fallbackUser.town || DEFAULT_DELIVERY_LOCATION.town,
        isLiveGps: false,
        label: 'Home'
      });
      return true;
    } finally {
      setIsLoading(false);
    }
  };

  // Instant Switch User function
  const switchUser = (selectedUser: CustomerUser) => {
    setUser(selectedUser);
    localStorage.setItem('kirana_current_user', JSON.stringify(selectedUser));

    // Update real-time delivery address to switched customer
    setDeliveryLocation({
      address: selectedUser.address || DEFAULT_DELIVERY_LOCATION.address,
      town: selectedUser.town || DEFAULT_DELIVERY_LOCATION.town,
      latitude: selectedUser.town?.toLowerCase().includes('guntur') ? 16.3052 : 17.4485,
      longitude: selectedUser.town?.toLowerCase().includes('guntur') ? 80.4412 : 78.3788,
      isLiveGps: false,
      label: 'Home'
    });
  };

  const switchUserById = async (userId: string) => {
    const found = availableUsers.find(u => u.id === userId);
    if (found) {
      switchUser(found);
    } else {
      try {
        const profile = await api.getCustomerProfile(userId);
        if (profile) {
          switchUser(profile);
        }
      } catch {
        // ignore
      }
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('kirana_current_user');
    localStorage.removeItem('kirana_auth_token');
    localStorage.removeItem('kirana_delivery_location');
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        availableUsers,
        isLoading,
        error,
        deliveryLocation,
        setDeliveryLocation,
        detectLiveLocation,
        login,
        register,
        switchUser,
        switchUserById,
        logout,
        refreshUsers,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
