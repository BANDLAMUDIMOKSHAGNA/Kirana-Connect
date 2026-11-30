export interface Shop {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  town: string;
  address: string;
  distance: number;
  distanceText: string;
  deliveryTime: string;
  rating: number;
  ratingCount: number;
  status: 'Open' | 'Closed';
  minOrder: number;
  deliveryFee: number;
  freeDeliveryAbove: number;
  image: string;
  badge?: string;
  approved: boolean;
  description: string;
  latitude?: number;
  longitude?: number;
}

export interface Town {
  id: string;
  name: string;
  state: string;
  areas: string;
}
