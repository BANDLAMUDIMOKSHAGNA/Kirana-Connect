import { Shop, Town } from '../types/shop';
import { Product, Category } from '../types/product';
import { Order } from '../types/order';

export const TOWNS: Town[] = [
  { id: 'guntur', name: 'Guntur', state: 'Andhra Pradesh', areas: 'Brodipet, Arundelpet, Pattabhipuram' },
  { id: 'vijayawada', name: 'Vijayawada', state: 'Andhra Pradesh', areas: 'Benz Circle, Governorpet, Patamata' },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', areas: 'Kukatpally, Ameerpet, Dilsukhnagar' },
];

export const CATEGORIES: Category[] = [
  { id: 'rice-grains', name: 'Rice & Grains', nameTe: 'బియ్యం & ధాన్యాలు', nameHi: 'चावल और अनाज', icon: '🌾', color: '#FFF3E0', description: 'Aged Sona Masoori, Basmati & Raw Rice' },
  { id: 'cooking-oils', name: 'Cooking Oils & Ghee', nameTe: 'నూనెలు & నెయ్యి', nameHi: 'खाद्य तेल और घी', icon: '🌻', color: '#FFFDE7', description: 'Sunflower, Groundnut oil & pure cow ghee' },
  { id: 'dals-pulses', name: 'Pulses & Dals', nameTe: 'పప్పులు & గింజలు', nameHi: 'दालें और दलहन', icon: '🥣', color: '#FBE9E7', description: 'Toor dal, Moong dal, Urad dal & Chana' },
  { id: 'spices-masala', name: 'Spices & Sugar', nameTe: 'మసాలాలు & పంచదార', nameHi: 'मसाले और चीनी', icon: '🌶️', color: '#FFEBEE', description: 'Guntur mirchi powder, crystal sugar & salt' },
  { id: 'dairy-milk', name: 'Dairy & Eggs', nameTe: 'పాల ఉత్పత్తులు', nameHi: 'डेयरी और दूध', icon: '🥛', color: '#E1F5FE', description: 'Fresh milk, butter & curd' },
  { id: 'snacks-biscuits', name: 'Snacks & Biscuits', nameTe: 'స్నాక్స్ & బిస్కెట్లు', nameHi: 'स्नैक्स और बिस्कुट', icon: '🍪', color: '#FFF8E1', description: 'Biscuits, noodles & namkeens' },
];

export const SHOPS: Shop[] = [
  {
    id: 'shop-01',
    name: 'Sri Lakshmi Kirana Store',
    ownerName: 'Lakshmi Narayana',
    phone: '+91 98480 11223',
    town: 'guntur',
    address: 'Shop #12, 4th Line, Brodipet, Guntur - 522002',
    distance: 1.2,
    distanceText: '1.2 km away',
    deliveryTime: '20-30 mins',
    rating: 4.8,
    ratingCount: 342,
    status: 'Open',
    minOrder: 100,
    deliveryFee: 20,
    freeDeliveryAbove: 300,
    image: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=600&auto=format&fit=crop&q=80',
    badge: '⭐ Local Favorite',
    approved: true,
    description: 'Trusted neighbourhood grocery store for over 22 years. Premium quality Sona Masoori, cold-pressed oils, and daily essentials.',
    latitude: 16.3052,
    longitude: 80.4412
  },
  {
    id: 'shop-02',
    name: 'Balaji General Stores',
    ownerName: 'Balaji Rao',
    phone: '+91 98480 22334',
    town: 'guntur',
    address: 'Main Bazaar Road, Arundelpet 2nd Lane, Guntur - 522002',
    distance: 2.5,
    distanceText: '2.5 km away',
    deliveryTime: '30-40 mins',
    rating: 4.6,
    ratingCount: 218,
    status: 'Open',
    minOrder: 150,
    deliveryFee: 25,
    freeDeliveryAbove: 350,
    image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600&auto=format&fit=crop&q=80',
    badge: '⚡ Fast Delivery',
    approved: true,
    description: 'Fresh groceries, spices from local farmers, packaged snacks, and dairy delivered quickly.',
    latitude: 16.3015,
    longitude: 80.4370
  },
  {
    id: 'shop-03',
    name: 'Sai Ram Kirana',
    ownerName: 'Sai Prasad',
    phone: '+91 98480 33445',
    town: 'guntur',
    address: 'Near Water Tank, Pattabhipuram, Guntur - 522006',
    distance: 3.0,
    distanceText: '3.0 km away',
    deliveryTime: '40-50 mins',
    rating: 4.2,
    ratingCount: 154,
    status: 'Closed',
    minOrder: 200,
    deliveryFee: 30,
    freeDeliveryAbove: 400,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
    badge: '🌙 Opens 6 PM',
    approved: true,
    description: 'Affordable wholesale rates on pulses, sugar, rice, and cooking ingredients.',
    latitude: 16.2950,
    longitude: 80.4520
  }
];

// 20 Products per shop as recommended
export const PRODUCTS_BY_SHOP: Record<string, Product[]> = {
  'shop-01': [
    { id: 'p1-01', shopId: 'shop-01', name: 'Sona Masoori Rice (Raw)', nameTe: 'సోనా మసూరి బియ్యం', category: 'rice-grains', price: 58, mrp: 65, unit: '1 kg', stock: 45, inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80', description: 'Naturally aged old crop Sona Masoori, non-sticky aromatic grain.', tags: ['rice', 'sona masoori', 'raw rice', 'బియ్యం'] },
    { id: 'p1-02', shopId: 'shop-01', name: 'Basmati Rice (Royal Feast)', nameTe: 'బాస్మతి బియ్యం', category: 'rice-grains', price: 110, mrp: 130, unit: '1 kg', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80', description: 'Extra long grain aromatic basmati rice for biryani.', tags: ['basmati', 'rice', 'బియ్యం'] },
    { id: 'p1-03', shopId: 'shop-01', name: 'Sona Masoori Rice (25 kg Bag)', nameTe: 'సోనా మసూరి బియ్యం 25 కేజీల బ్యాగ్', category: 'rice-grains', price: 1390, mrp: 1550, unit: '25 kg bag', stock: 12, inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80', description: 'Full family 25 kg bag from Kurnool mills.', tags: ['rice bag', '25kg', 'బియ్యం'] },
    { id: 'p1-04', shopId: 'shop-01', name: 'Freedom Refined Sunflower Oil', nameTe: 'ఫ్రీడం సన్‌ఫ్లవర్ నూనె', category: 'cooking-oils', price: 135, mrp: 150, unit: '1 Litre Pouch', stock: 30, inStock: true, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80', description: 'Enriched with Vitamin A & D, light cooking oil.', tags: ['oil', 'sunflower oil', 'freedom', 'నూనె'] },
    { id: 'p1-05', shopId: 'shop-01', name: 'Gold Drop Sunflower Oil', nameTe: 'గోల్డ్ డ్రాప్ నూనె', category: 'cooking-oils', price: 132, mrp: 145, unit: '1 Litre Pouch', stock: 18, inStock: true, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80', description: 'Triple refined high quality sunflower oil.', tags: ['oil', 'gold drop', 'నూనె'] },
    { id: 'p1-06', shopId: 'shop-01', name: 'Vijaya Pure Cow Ghee', nameTe: 'విజయ ఆవు నెయ్యి', category: 'cooking-oils', price: 340, mrp: 375, unit: '500 ml Jar', stock: 14, inStock: true, image: 'https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?w=500&auto=format&fit=crop&q=80', description: 'Aromatic pure cow ghee from Vijaya cooperative.', tags: ['ghee', 'cow ghee', 'నెయ్యి'] },
    { id: 'p1-07', shopId: 'shop-01', name: 'Refined White Sugar', nameTe: 'శుద్ధి చేసిన పంచదార', category: 'spices-masala', price: 44, mrp: 48, unit: '1 kg', stock: 60, inStock: true, image: 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=500&auto=format&fit=crop&q=80', description: 'Sparkling sulfur-free white crystal sugar.', tags: ['sugar', 'panchadara', 'పంచదార'] },
    { id: 'p1-08', shopId: 'shop-01', name: 'Tata Salt Iodized', nameTe: 'టాటా ఉప్పు', category: 'spices-masala', price: 26, mrp: 28, unit: '1 kg Pack', stock: 50, inStock: true, image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=500&auto=format&fit=crop&q=80', description: 'Desh ka namak, vacuum evaporated iodized salt.', tags: ['salt', 'tata salt', 'uppu', 'ఉప్పు'] },
    { id: 'p1-09', shopId: 'shop-01', name: 'Premium Toor Dal (కందిపప్పు)', nameTe: 'నాణ్యమైన కందిపప్పు', category: 'dals-pulses', price: 165, mrp: 185, unit: '1 kg', stock: 35, inStock: true, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop&q=80', description: 'Unpolished protein-rich Toor dal.', tags: ['toor dal', 'kandi pappu', 'కందిపప్పు'] },
    { id: 'p1-10', shopId: 'shop-01', name: 'Yellow Moong Dal (పెసరపప్పు)', nameTe: 'పసుపు పెసరపప్పు', category: 'dals-pulses', price: 138, mrp: 155, unit: '1 kg', stock: 25, inStock: true, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&auto=format&fit=crop&q=80', description: 'Split washed yellow moong dal.', tags: ['moong dal', 'pesara pappu', 'పెసరపప్పు'] },
    { id: 'p1-11', shopId: 'shop-01', name: 'Urad Dal Gota (మినపప్పు)', nameTe: 'మినప గుండ్లు', category: 'dals-pulses', price: 155, mrp: 175, unit: '1 kg', stock: 22, inStock: true, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&auto=format&fit=crop&q=80', description: 'Whole white urad dal for fluffy idlis and vadas.', tags: ['urad dal', 'minapa pappu', 'మినపప్పు'] },
    { id: 'p1-12', shopId: 'shop-01', name: 'Aashirvaad Superior MP Atta', nameTe: 'ఆశీర్వాద్ గోధుమ పిండి', category: 'rice-grains', price: 265, mrp: 290, unit: '5 kg Bag', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80', description: '100% whole wheat flour for soft rotis.', tags: ['atta', 'wheat', 'గోధుమ పిండి'] },
    { id: 'p1-13', shopId: 'shop-01', name: 'Heritage Fresh Toned Milk', nameTe: 'హెరిటేజ్ తాజా పాలు', category: 'dairy-milk', price: 30, mrp: 32, unit: '500 ml Pouch', stock: 40, inStock: true, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=80', description: 'Fresh pasteurized toned milk.', tags: ['milk', 'heritage', 'పాలు'] },
    { id: 'p1-14', shopId: 'shop-01', name: 'Amul Salted Butter', nameTe: 'అమూల్ బటర్', category: 'dairy-milk', price: 58, mrp: 60, unit: '100g Pack', stock: 18, inStock: true, image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&auto=format&fit=crop&q=80', description: 'Classic creamy table butter.', tags: ['butter', 'amul', 'వెన్న'] },
    { id: 'p1-15', shopId: 'shop-01', name: 'Guntur Special Mirchi Powder', nameTe: 'గుంటూరు కారం పొడి', category: 'spices-masala', price: 185, mrp: 210, unit: '500g Pack', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&auto=format&fit=crop&q=80', description: 'Fiery authentic hot Guntur chillies ground fine.', tags: ['chilli', 'mirchi', 'karam', 'కారం పొడి'] },
    { id: 'p1-16', shopId: 'shop-01', name: 'Everest Turmeric Powder', nameTe: 'పసుపు పొడి', category: 'spices-masala', price: 52, mrp: 58, unit: '200g Pack', stock: 30, inStock: true, image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500&auto=format&fit=crop&q=80', description: 'Pure golden turmeric powder.', tags: ['turmeric', 'pasupu', 'పసుపు'] },
    { id: 'p1-17', shopId: 'shop-01', name: 'Maggi 2-Minute Masala Noodles', nameTe: 'మ్యాగీ నూడుల్స్ (4 ప్యాక్)', category: 'snacks-biscuits', price: 56, mrp: 60, unit: 'Pack of 4', stock: 22, inStock: true, image: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&auto=format&fit=crop&q=80', description: 'Classic masala instant noodles.', tags: ['maggi', 'noodles', 'నూడుల్స్'] },
    { id: 'p1-18', shopId: 'shop-01', name: 'Parle-G Gold Biscuits', nameTe: 'పార్లే-జి బిస్కెట్లు', category: 'snacks-biscuits', price: 85, mrp: 95, unit: '1 kg Family Pack', stock: 16, inStock: true, image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=80', description: 'Beloved glucose biscuits for tea time.', tags: ['biscuits', 'parle-g', 'బిస్కెట్లు'] },
    { id: 'p1-19', shopId: 'shop-01', name: 'Red Fresh Farm Onions', nameTe: 'తాజా ఉల్లిపాయలు', category: 'spices-masala', price: 38, mrp: 45, unit: '1 kg', stock: 30, inStock: true, image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=500&auto=format&fit=crop&q=80', description: 'Directly sourced firm red onions.', tags: ['onion', 'onions', 'ఉల్లిపాయలు'] },
    { id: 'p1-20', shopId: 'shop-01', name: 'Fresh Country Potatoes', nameTe: 'బంగాళాదుంపలు', category: 'spices-masala', price: 32, mrp: 40, unit: '1 kg', stock: 25, inStock: true, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format&fit=crop&q=80', description: 'Sound medium cooking potatoes.', tags: ['potato', 'potatoes', 'బంగాళాదుంపలు'] }
  ],

  'shop-02': [
    { id: 'p2-01', shopId: 'shop-02', name: 'Sona Masoori Rice (Raw)', nameTe: 'సోనా మసూరి బియ్యం', category: 'rice-grains', price: 60, mrp: 68, unit: '1 kg', stock: 50, inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80', description: 'Polished fine grain Sona Masoori.', tags: ['rice', 'sona masoori', 'బియ్యం'] },
    { id: 'p2-02', shopId: 'shop-02', name: 'Basmati Rice (Kohinoor)', nameTe: 'బాస్మతి బియ్యం', category: 'rice-grains', price: 115, mrp: 135, unit: '1 kg', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80', description: 'Aromatic traditional basmati.', tags: ['basmati', 'rice', 'బియ్యం'] },
    { id: 'p2-03', shopId: 'shop-02', name: 'Fortune Sunlite Refined Oil', nameTe: 'ఫార్చ్యూన్ సన్‌లైట్ నూనె', category: 'cooking-oils', price: 138, mrp: 155, unit: '1 Litre Pouch', stock: 24, inStock: true, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80', description: 'Fortified healthy sunflower oil.', tags: ['oil', 'fortune', 'sunflower oil', 'నూనె'] },
    { id: 'p2-04', shopId: 'shop-02', name: 'Refined White Sugar', nameTe: 'పంచదార', category: 'spices-masala', price: 43, mrp: 48, unit: '1 kg', stock: 40, inStock: true, image: 'https://images.unsplash.com/photo-1622484212850-cab596d66e34?w=500&auto=format&fit=crop&q=80', description: 'Fine crystal sugar.', tags: ['sugar', 'panchadara', 'పంచదార'] },
    { id: 'p2-05', shopId: 'shop-02', name: 'Tata Salt Crystal (దొడ్డు ఉప్పు)', nameTe: 'రాతి ఉప్పు', category: 'spices-masala', price: 20, mrp: 24, unit: '1 kg Pack', stock: 35, inStock: true, image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=500&auto=format&fit=crop&q=80', description: 'Pure natural rock salt crystals.', tags: ['salt', 'crystal salt', 'ఉప్పు'] },
    { id: 'p2-06', shopId: 'shop-02', name: 'Premium Toor Dal', nameTe: 'కందిపప్పు', category: 'dals-pulses', price: 168, mrp: 190, unit: '1 kg', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop&q=80', description: 'A-grade cleaned toor dal.', tags: ['toor dal', 'kandi pappu', 'కందిపప్పు'] },
    { id: 'p2-07', shopId: 'shop-02', name: 'Amul Taaza Milk', nameTe: 'అమూల్ తాజా పాలు', category: 'dairy-milk', price: 36, mrp: 38, unit: '500 ml Tetra', stock: 18, inStock: true, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=80', description: 'UHT treated long life toned milk.', tags: ['milk', 'amul', 'పాలు'] },
    { id: 'p2-08', shopId: 'shop-02', name: 'Parle-G Gold Biscuits', nameTe: 'పార్లే-జి బిస్కెట్లు', category: 'snacks-biscuits', price: 85, mrp: 95, unit: '1 kg Pack', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=80', description: 'Family pack glucose biscuits.', tags: ['biscuits', 'parle-g', 'బిస్కెట్లు'] },
    { id: 'p2-09', shopId: 'shop-02', name: 'Farm Fresh Tomatoes', nameTe: 'తాజా టమాటాలు', category: 'spices-masala', price: 28, mrp: 35, unit: '1 kg', stock: 35, inStock: true, image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&auto=format&fit=crop&q=80', description: 'Ripe local sour cooking tomatoes.', tags: ['tomato', 'tomatoes', 'టమాటాలు'] },
    { id: 'p2-10', shopId: 'shop-02', name: 'Pillsbury Chakki Fresh Atta', nameTe: 'పిల్స్‌బరీ గోధుమ పిండి', category: 'rice-grains', price: 260, mrp: 285, unit: '5 kg Bag', stock: 14, inStock: true, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80', description: 'Chakki ground whole wheat flour.', tags: ['atta', 'wheat', 'గోధుమ పిండి'] },
    { id: 'p2-11', shopId: 'shop-02', name: 'Gemini Sunflower Oil', nameTe: 'జెమినీ సన్‌ఫ్లవర్ నూనె', category: 'cooking-oils', price: 136, mrp: 148, unit: '1 Litre Pouch', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80', description: 'Nutri Fresh lock sunflower oil.', tags: ['oil', 'gemini', 'నూనె'] },
    { id: 'p2-12', shopId: 'shop-02', name: 'Amul Cow Ghee', nameTe: 'అమూల్ ఆవు నెయ్యి', category: 'cooking-oils', price: 350, mrp: 380, unit: '500 ml Tin', stock: 10, inStock: true, image: 'https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?w=500&auto=format&fit=crop&q=80', description: 'Golden aroma pure cow ghee.', tags: ['ghee', 'amul', 'నెయ్యి'] },
    { id: 'p2-13', shopId: 'shop-02', name: 'Chana Dal (శనగపప్పు)', nameTe: 'శనగపప్పు', category: 'dals-pulses', price: 95, mrp: 110, unit: '1 kg', stock: 30, inStock: true, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&auto=format&fit=crop&q=80', description: 'Split Bengal gram for chana masala and snacks.', tags: ['chana dal', 'senaga pappu', 'శనగపప్పు'] },
    { id: 'p2-14', shopId: 'shop-02', name: 'Moong Dal Washed', nameTe: 'పెసరపప్పు', category: 'dals-pulses', price: 140, mrp: 155, unit: '1 kg', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&auto=format&fit=crop&q=80', description: 'Easy cooking split moong dal.', tags: ['moong dal', 'పెసరపప్పు'] },
    { id: 'p2-15', shopId: 'shop-02', name: 'Bourbon Chocolate Biscuits', nameTe: 'బార్బన్ బిస్కెట్లు', category: 'snacks-biscuits', price: 40, mrp: 45, unit: '150g Pack', stock: 25, inStock: true, image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=80', description: 'Chocolate cream sandwich biscuits.', tags: ['biscuits', 'bourbon', 'బిస్కెట్లు'] },
    { id: 'p2-16', shopId: 'shop-02', name: 'Yippee Magic Masala Noodles', nameTe: 'యిప్పీ నూడుల్స్', category: 'snacks-biscuits', price: 54, mrp: 60, unit: '4 Pack', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&auto=format&fit=crop&q=80', description: 'Non-sticky round block masala noodles.', tags: ['noodles', 'yippee', 'నూడుల్స్'] },
    { id: 'p2-17', shopId: 'shop-02', name: 'Fresh Green Chillies', nameTe: 'పచ్చి మిరపకాయలు', category: 'spices-masala', price: 20, mrp: 25, unit: '250g', stock: 18, inStock: true, image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&auto=format&fit=crop&q=80', description: 'Fiery fresh spicy green chillies.', tags: ['chilli', 'mirchi', 'మిరపకాయలు'] },
    { id: 'p2-18', shopId: 'shop-02', name: 'Ginger Farm Fresh', nameTe: 'తాజా అల్లం', category: 'spices-masala', price: 35, mrp: 40, unit: '250g', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500&auto=format&fit=crop&q=80', description: 'Aromatic sound raw ginger.', tags: ['ginger', 'allam', 'అల్లం'] },
    { id: 'p2-19', shopId: 'shop-02', name: 'Garlic Bulbs (వెల్లుల్లి)', nameTe: 'వెల్లుల్లి పాయలు', category: 'spices-masala', price: 60, mrp: 70, unit: '250g', stock: 12, inStock: true, image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=500&auto=format&fit=crop&q=80', description: 'Solid dried garlic cloves.', tags: ['garlic', 'vellulli', 'వెల్లుల్లి'] },
    { id: 'p2-20', shopId: 'shop-02', name: 'Fresh Country Potatoes', nameTe: 'బంగాళాదుంపలు', category: 'spices-masala', price: 34, mrp: 40, unit: '1 kg', stock: 30, inStock: true, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format&fit=crop&q=80', description: 'Fresh potatoes.', tags: ['potato', 'potatoes', 'బంగాళాదుంపలు'] }
  ],

  'shop-03': [
    { id: 'p3-01', shopId: 'shop-03', name: 'Sona Masoori Rice', nameTe: 'సోనా మసూరి బియ్యం', category: 'rice-grains', price: 56, mrp: 65, unit: '1 kg', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80', description: 'Wholesale rate raw rice.', tags: ['rice', 'బియ్యం'] },
    { id: 'p3-02', shopId: 'shop-03', name: 'Basmati Rice (Classic)', nameTe: 'బాస్మతి బియ్యం', category: 'rice-grains', price: 105, mrp: 125, unit: '1 kg', stock: 10, inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80', description: 'Value pack long basmati grain.', tags: ['basmati', 'rice', 'బియ్యం'] },
    { id: 'p3-03', shopId: 'shop-03', name: 'Brown Rice Organic', nameTe: 'బ్రౌన్ రైస్', category: 'rice-grains', price: 75, mrp: 90, unit: '1 kg', stock: 12, inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80', description: 'High fiber whole grain brown rice.', tags: ['brown rice', 'rice', 'బ్రౌన్ రైస్'] },
    { id: 'p3-04', shopId: 'shop-03', name: 'Gemini Sunflower Oil', nameTe: 'జెమినీ నూనె', category: 'cooking-oils', price: 134, mrp: 148, unit: '1 Litre Pouch', stock: 14, inStock: true, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80', description: 'Pure refined sunflower oil.', tags: ['oil', 'gemini', 'నూనె'] },
    { id: 'p3-05', shopId: 'shop-03', name: 'Groundnut Oil (గానుగ నూనె)', nameTe: 'వేరుశనగ నూనె', category: 'cooking-oils', price: 175, mrp: 195, unit: '1 Litre Bottle', stock: 10, inStock: true, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80', description: 'Cold pressed unfiltered groundnut oil.', tags: ['oil', 'groundnut oil', 'నూనె'] },
    { id: 'p3-06', shopId: 'shop-03', name: 'Pure Buffalo Ghee (గేదె నెయ్యి)', nameTe: 'గేదె నెయ్యి', category: 'cooking-oils', price: 360, mrp: 400, unit: '500 ml Jar', stock: 8, inStock: true, image: 'https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?w=500&auto=format&fit=crop&q=80', description: 'Traditional white village buffalo ghee.', tags: ['ghee', 'buffalo ghee', 'నెయ్యి'] },
    { id: 'p3-07', shopId: 'shop-03', name: 'Refined Sugar', nameTe: 'పంచదార', category: 'spices-masala', price: 45, mrp: 49, unit: '1 kg', stock: 30, inStock: true, image: 'https://images.unsplash.com/photo-1622484212850-cab596d66e34?w=500&auto=format&fit=crop&q=80', description: 'Medium crystal sugar.', tags: ['sugar', 'పంచదార'] },
    { id: 'p3-08', shopId: 'shop-03', name: 'Jaggery Powder (బెల్లం పొడి)', nameTe: 'తాజా బెల్లం పొడి', category: 'spices-masala', price: 65, mrp: 75, unit: '1 kg', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1622484212850-cab596d66e34?w=500&auto=format&fit=crop&q=80', description: 'Organic unrefined cane jaggery powder.', tags: ['jaggery', 'bellam', 'బెల్లం'] },
    { id: 'p3-09', shopId: 'shop-03', name: 'Tata Salt Iodized', nameTe: 'ఉప్పు', category: 'spices-masala', price: 25, mrp: 28, unit: '1 kg Pack', stock: 40, inStock: true, image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=500&auto=format&fit=crop&q=80', description: 'Iodized table salt.', tags: ['salt', 'ఉప్పు'] },
    { id: 'p3-10', shopId: 'shop-03', name: 'Toor Dal Desi', nameTe: 'కందిపప్పు', category: 'dals-pulses', price: 160, mrp: 180, unit: '1 kg', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop&q=80', description: 'Desi toor dal, quick cooking.', tags: ['toor dal', 'కందిపప్పు'] },
    { id: 'p3-11', shopId: 'shop-03', name: 'Moong Dal Split', nameTe: 'పెసరపప్పు', category: 'dals-pulses', price: 135, mrp: 150, unit: '1 kg', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&auto=format&fit=crop&q=80', description: 'Split moong dal.', tags: ['moong dal', 'పెసరపప్పు'] },
    { id: 'p3-12', shopId: 'shop-03', name: 'Wheat Flour / Atta', nameTe: 'గోధుమ పిండి', category: 'rice-grains', price: 250, mrp: 275, unit: '5 kg Bag', stock: 10, inStock: true, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80', description: 'Fresh chakki atta.', tags: ['atta', 'గోధుమ పిండి'] },
    { id: 'p3-13', shopId: 'shop-03', name: 'Heritage Full Cream Milk', nameTe: 'హెరిటేజ్ క్రీమ్ పాలు', category: 'dairy-milk', price: 34, mrp: 36, unit: '500 ml Pouch', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=80', description: 'Rich full cream pasteurized milk.', tags: ['milk', 'పాలు'] },
    { id: 'p3-14', shopId: 'shop-03', name: 'Curd Pouch Fresh (పెరుగు)', nameTe: 'తాజా పెరుగు', category: 'dairy-milk', price: 28, mrp: 30, unit: '500g Pouch', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=80', description: 'Thick creamy fresh curd.', tags: ['curd', 'perugu', 'పెరుగు'] },
    { id: 'p3-15', shopId: 'shop-03', name: 'Red Chilli Powder Standard', nameTe: 'కారం పొడి', category: 'spices-masala', price: 175, mrp: 200, unit: '500g Pack', stock: 15, inStock: true, image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&auto=format&fit=crop&q=80', description: 'Standard spicy mirchi powder.', tags: ['chilli', 'karam', 'కారం పొడి'] },
    { id: 'p3-16', shopId: 'shop-03', name: 'Turmeric Powder (పసుపు)', nameTe: 'పసుపు పొడి', category: 'spices-masala', price: 50, mrp: 55, unit: '200g Pack', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500&auto=format&fit=crop&q=80', description: 'Pure turmeric powder.', tags: ['turmeric', 'పసుపు'] },
    { id: 'p3-17', shopId: 'shop-03', name: 'Good Day Butter Biscuits', nameTe: 'గుడ్ డే బిస్కెట్లు', category: 'snacks-biscuits', price: 30, mrp: 35, unit: '120g Pack', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=80', description: 'Rich butter cookies.', tags: ['biscuits', 'good day', 'బిస్కెట్లు'] },
    { id: 'p3-18', shopId: 'shop-03', name: 'Maggi Noodles 2-Minute', nameTe: 'మ్యాగీ నూడుల్స్', category: 'snacks-biscuits', price: 14, mrp: 15, unit: 'Single Pack (70g)', stock: 35, inStock: true, image: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&auto=format&fit=crop&q=80', description: 'Instant masala noodles.', tags: ['maggi', 'noodles', 'నూడుల్స్'] },
    { id: 'p3-19', shopId: 'shop-03', name: 'Farm Onions', nameTe: 'ఉల్లిపాయలు', category: 'spices-masala', price: 36, mrp: 42, unit: '1 kg', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=500&auto=format&fit=crop&q=80', description: 'Red onions.', tags: ['onion', 'ఉల్లిపాయలు'] },
    { id: 'p3-20', shopId: 'shop-03', name: 'Farm Potatoes', nameTe: 'బంగాళాదుంపలు', category: 'spices-masala', price: 30, mrp: 38, unit: '1 kg', stock: 20, inStock: true, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format&fit=crop&q=80', description: 'Fresh potatoes.', tags: ['potato', 'బంగాళాదుంపలు'] }
  ]
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'KC-1001',
    shopId: 'shop-01',
    shopName: 'Sri Lakshmi Kirana Store',
    customerName: 'Ramesh Chowdary',
    customerPhone: '+91 98491 55667',
    address: 'Flat 302, Sai Residency, Brodipet 6th Line, Guntur - 522002',
    items: [
      { id: 'p1-01', name: 'Sona Masoori Rice (Raw)', quantity: 2, unit: '1 kg', price: 58, subtotal: 116 },
      { id: 'p1-04', name: 'Freedom Refined Sunflower Oil', quantity: 1, unit: '1 Litre Pouch', price: 135, subtotal: 135 }
    ],
    itemTotal: 251,
    deliveryFee: 20,
    handlingFee: 5,
    discount: 0,
    totalAmount: 276,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Pending',
    status: 'Order Placed',
    riderName: 'Naveen Kumar',
    riderPhone: '+91 99881 22334',
    orderTime: '2026-11-11T19:30:00+05:30',
    estimatedDelivery: '30 mins',
    notes: 'Please ring bell twice on 3rd floor.'
  }
];
