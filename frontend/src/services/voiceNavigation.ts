import { Product } from '../types/product';
import { SHOPS, PRODUCTS_BY_SHOP } from './mockData';

export type VoiceActionType =
  // 1. Navigation
  | 'NAV_HOME'
  | 'NAV_SHOPS'
  | 'NAV_SHOP_BY_INDEX'
  | 'NAV_SHOP_BY_NAME'
  | 'NAV_CART'
  | 'NAV_CHECKOUT'
  | 'NAV_ORDERS'
  | 'NAV_PROFILE'
  | 'NAV_LOGIN'
  | 'NAV_BACK'
  | 'NAV_FORWARD'
  // 2. Scrolling
  | 'SCROLL_DOWN'
  | 'SCROLL_UP'
  | 'SCROLL_TOP'
  | 'SCROLL_BOTTOM'
  // 3. Product & Search
  | 'SEARCH_PRODUCT'
  | 'OPEN_PRODUCT_BY_INDEX'
  | 'SHOW_SHOP_PRODUCTS'
  | 'OPEN_SHOP_AND_SEARCH'
  // 4. Cart Operations
  | 'CART_ADD'
  | 'CART_REMOVE'
  | 'CART_INCREASE'
  | 'CART_DECREASE'
  | 'CART_TOTAL'
  | 'CART_CLEAR'
  // 5. General
  | 'GREETING'
  | 'UNKNOWN';

export interface ParsedVoiceIntent {
  action: VoiceActionType;
  shopId?: string;
  shopName?: string;
  productName?: string;
  query?: string;
  index?: number;
  scrollAmount?: 'small' | 'normal' | 'more';
  items?: { product: Product; quantity: number }[];
  speechReply: string;
  balloonSuccessText: string;
  balloonProcessingText: string;
  actionTag: string;
}

export interface VoiceContext {
  pathname: string;
  selectedShopId: string;
  cartItems: any[];
  cartTotal: number;
  itemCount: number;
  shopProducts: Product[];
  language: 'EN' | 'TE' | 'HI';
}

/**
 * Intelligent Intent Parser for Kirana Connect Voice Navigation
 * Understands English, Telugu, Hindi, and mixed-language commands with context awareness.
 */
export function interpretVoiceCommand(
  rawText: string,
  context: VoiceContext
): ParsedVoiceIntent {
  const lower = rawText.trim().toLowerCase();
  const { pathname, selectedShopId, cartItems, cartTotal, itemCount, shopProducts, language } = context;
  const activeShop = SHOPS.find(s => s.id === selectedShopId) || SHOPS[0];

  // =========================================================================
  // 1. COMPOUND INTENTS (e.g., "Open Lakshmi store and show rice")
  // =========================================================================
  if (
    (lower.includes('open') || lower.includes('show')) &&
    (lower.includes('lakshmi') || lower.includes('general store')) &&
    (lower.includes('and show') || lower.includes('and find') || lower.includes('and search') || lower.includes('rice') || lower.includes('atta'))
  ) {
    const productQuery = lower.includes('rice') ? 'rice' : lower.includes('atta') ? 'atta' : 'rice';
    return {
      action: 'OPEN_SHOP_AND_SEARCH',
      shopId: 'shop-01',
      shopName: 'Lakshmi General Store',
      query: productQuery,
      actionTag: 'OPEN_AND_SEARCH',
      balloonProcessingText: `Opening Lakshmi Store for ${productQuery}... ✨`,
      balloonSuccessText: `Lakshmi Store opened with ${productQuery}! ✅`,
      speechReply: `Opening Lakshmi General Store and showing available ${productQuery}.`
    };
  }

  // =========================================================================
  // 2. WEBSITE NAVIGATION COMMANDS (Table from Section 1)
  // =========================================================================
  if (
    lower === 'go to homepage' ||
    lower === 'homepage' ||
    lower === 'go home' ||
    lower === 'home' ||
    lower.includes('హోమ్‌పేజీ') ||
    lower.includes('होमपेज')
  ) {
    return {
      action: 'NAV_HOME',
      actionTag: 'NAV_HOME',
      balloonProcessingText: 'Taking you to homepage... ✨',
      balloonSuccessText: 'Welcome to Kirana Connect Homepage! 🏠',
      speechReply: 'Taking you to the Kirana Connect homepage.'
    };
  }

  if (
    lower.includes('show nearby shops') ||
    lower.includes('nearby shops') ||
    lower.includes('show shops near me') ||
    lower.includes('shops near me') ||
    lower.includes('show grocery shops') ||
    lower.includes('browse shops') ||
    lower.includes('go back to shops') ||
    lower.includes('all shops') ||
    lower.includes('దుకాణాలు చూపించు') ||
    lower.includes('दुकानें दिखाओ')
  ) {
    return {
      action: 'NAV_SHOPS',
      actionTag: 'NAV_SHOPS',
      balloonProcessingText: 'Finding nearby Kirana shops... ✨',
      balloonSuccessText: '18 Verified local shops opened! 🏪',
      speechReply: 'Opening directory of 18 verified Kirana stores near you.'
    };
  }

  if (
    lower.includes('open the first shop') ||
    lower.includes('open first shop') ||
    lower.includes('first store') ||
    lower.includes('మొదటి దుకాణం') ||
    lower.includes('पहली दुकान')
  ) {
    const firstShop = SHOPS[0];
    return {
      action: 'NAV_SHOP_BY_INDEX',
      index: 0,
      shopId: firstShop.id,
      shopName: firstShop.name,
      actionTag: 'OPEN_SHOP',
      balloonProcessingText: `Opening ${firstShop.name}... ✨`,
      balloonSuccessText: `${firstShop.name} opened! ✅`,
      speechReply: `Opening the first shop, ${firstShop.name}.`
    };
  }

  if (
    lower.includes('open the second shop') ||
    lower.includes('open second shop') ||
    lower.includes('second store') ||
    lower.includes('రెండవ దుకాణం') ||
    lower.includes('दूसरी दुकान')
  ) {
    const secondShop = SHOPS[1] || SHOPS[0];
    return {
      action: 'NAV_SHOP_BY_INDEX',
      index: 1,
      shopId: secondShop.id,
      shopName: secondShop.name,
      actionTag: 'OPEN_SHOP',
      balloonProcessingText: `Opening ${secondShop.name}... ✨`,
      balloonSuccessText: `${secondShop.name} opened! ✅`,
      speechReply: `Opening the second shop, ${secondShop.name}.`
    };
  }

  if (
    lower.includes('lakshmi') ||
    lower.includes('sri lakshmi') ||
    lower.includes('lakshmi store') ||
    lower.includes('lakshmi general store') ||
    lower.includes('లక్ష్మి కిరాణా') ||
    lower.includes('లక్ష్మి స్టోర్') ||
    lower.includes('लक्ष्मी स्टोर')
  ) {
    return {
      action: 'NAV_SHOP_BY_NAME',
      shopId: 'shop-01',
      shopName: 'Lakshmi General Store',
      actionTag: 'OPEN_SHOP',
      balloonProcessingText: 'Opening your store... ✨',
      balloonSuccessText: 'Lakshmi General Store opened successfully! ✅',
      speechReply: 'Opening Lakshmi General Store for you now.'
    };
  }

  if (
    lower.includes('balaji') ||
    lower.includes('balaji store') ||
    lower.includes('balaji general store') ||
    lower.includes('బాలాజీ') ||
    lower.includes('बालाजी')
  ) {
    return {
      action: 'NAV_SHOP_BY_NAME',
      shopId: 'shop-02',
      shopName: 'Balaji General Stores',
      actionTag: 'OPEN_SHOP',
      balloonProcessingText: 'Opening Balaji General Stores... ✨',
      balloonSuccessText: 'Balaji General Stores opened successfully! ✅',
      speechReply: 'Opening Balaji General Stores for you.'
    };
  }

  if (
    lower === 'go back' ||
    lower.includes('go to previous page') ||
    lower.includes('previous page') ||
    lower.includes('navigate back') ||
    lower.includes('వెనక్కి వెళ్లు') ||
    lower.includes('पीछे जाओ')
  ) {
    return {
      action: 'NAV_BACK',
      actionTag: 'NAV_BACK',
      balloonProcessingText: 'Going back... ✨',
      balloonSuccessText: 'Returned to previous page! ↩️',
      speechReply: 'Going back to the previous page.'
    };
  }

  if (
    lower === 'go forward' ||
    lower.includes('navigate forward') ||
    lower.includes('ముందుకు వెళ్లు') ||
    lower.includes('आगे जाओ')
  ) {
    return {
      action: 'NAV_FORWARD',
      actionTag: 'NAV_FORWARD',
      balloonProcessingText: 'Going forward... ✨',
      balloonSuccessText: 'Navigated forward! ↪️',
      speechReply: 'Navigating forward.'
    };
  }

  if (
    lower.includes('open my cart') ||
    lower.includes('open cart') ||
    lower.includes('show my cart') ||
    lower.includes('show cart') ||
    lower.includes('view cart') ||
    lower.includes('go to cart') ||
    lower.includes('కార్ట్ తెరువు') ||
    lower.includes('కార్ట్ చూపించు') ||
    lower.includes('कार्ट खोलो')
  ) {
    return {
      action: 'NAV_CART',
      actionTag: 'NAV_CART',
      balloonProcessingText: 'Opening your shopping cart... ✨',
      balloonSuccessText: `Your cart is open (${itemCount} items)! 🛒`,
      speechReply: `Opening your cart. You have ${itemCount} items waiting.`
    };
  }

  if (
    lower.includes('go to checkout') ||
    lower.includes('proceed to checkout') ||
    lower.includes('checkout') ||
    lower.includes('place order') ||
    lower.includes('ఆర్డర్ చేయండి') ||
    lower.includes('चेकआउट')
  ) {
    return {
      action: 'NAV_CHECKOUT',
      actionTag: 'NAV_CHECKOUT',
      balloonProcessingText: 'Proceeding to checkout... ✨',
      balloonSuccessText: 'Checkout ready! 💳',
      speechReply: 'Taking you to checkout to confirm delivery and payment.'
    };
  }

  if (
    lower.includes('show my orders') ||
    lower.includes('my orders') ||
    lower.includes('order history') ||
    lower.includes('where is my order') ||
    lower.includes('track my order') ||
    lower.includes('order status') ||
    lower.includes('నా ఆర్డర్లు') ||
    lower.includes('आर्डर इतिहास')
  ) {
    return {
      action: 'NAV_ORDERS',
      actionTag: 'NAV_ORDERS',
      balloonProcessingText: 'Loading your orders... ✨',
      balloonSuccessText: 'Order history opened! 📦',
      speechReply: 'Opening live tracking and order history for you.'
    };
  }

  if (
    lower.includes('open my profile') ||
    lower.includes('my profile') ||
    lower.includes('profile') ||
    lower.includes('khata') ||
    lower.includes('ledger') ||
    lower.includes('ఖాతా') ||
    lower.includes('खाता')
  ) {
    return {
      action: 'NAV_PROFILE',
      actionTag: 'NAV_PROFILE',
      balloonProcessingText: 'Opening customer profile & Khata... ✨',
      balloonSuccessText: 'Profile and Khata ledger opened! 👤',
      speechReply: 'Opening your customer profile and Kirana Khata ledger.'
    };
  }

  if (
    lower.includes('go to login') ||
    lower.includes('login page') ||
    lower.includes('store login') ||
    lower.includes('merchant login') ||
    lower.includes('లాగిన్') ||
    lower.includes('लॉगिन')
  ) {
    return {
      action: 'NAV_LOGIN',
      actionTag: 'NAV_LOGIN',
      balloonProcessingText: 'Opening login portal... ✨',
      balloonSuccessText: 'Store login opened! 🔐',
      speechReply: 'Opening the Kirana merchant login portal.'
    };
  }

  // =========================================================================
  // 3. VOICE-CONTROLLED SCROLLING (Section 2)
  // =========================================================================
  if (lower.includes('scroll to the top') || lower.includes('scroll to top') || lower.includes('go to top') || lower.includes('top of page')) {
    return {
      action: 'SCROLL_TOP',
      actionTag: 'SCROLL_TOP',
      balloonProcessingText: 'Scrolling to top... ✨',
      balloonSuccessText: 'Scrolled to top! ⬆️',
      speechReply: 'Scrolling to the top of the page.'
    };
  }

  if (lower.includes('scroll to the bottom') || lower.includes('scroll to bottom') || lower.includes('bottom of page')) {
    return {
      action: 'SCROLL_BOTTOM',
      actionTag: 'SCROLL_BOTTOM',
      balloonProcessingText: 'Scrolling to bottom... ✨',
      balloonSuccessText: 'Scrolled to bottom! ⬇️',
      speechReply: 'Scrolling to the bottom of the page.'
    };
  }

  if (lower.includes('scroll down slowly') || lower.includes('scroll down a little') || lower.includes('scroll a little down')) {
    return {
      action: 'SCROLL_DOWN',
      scrollAmount: 'small',
      actionTag: 'SCROLL_DOWN',
      balloonProcessingText: 'Scrolling down gently... ✨',
      balloonSuccessText: 'Scrolled down a little! ⬇️',
      speechReply: 'Scrolling down slowly.'
    };
  }

  if (lower.includes('scroll down more') || lower.includes('scroll down a lot')) {
    return {
      action: 'SCROLL_DOWN',
      scrollAmount: 'more',
      actionTag: 'SCROLL_DOWN',
      balloonProcessingText: 'Scrolling down more... ✨',
      balloonSuccessText: 'Scrolled down! ⬇️',
      speechReply: 'Scrolling down more.'
    };
  }

  if (
    lower.includes('scroll down') ||
    lower.includes('go to the next section') ||
    lower.includes('show more products') ||
    lower.includes('show more results') ||
    lower.includes('కిందకి స్క్రోల్') ||
    lower.includes('नीचे स्क्रॉल')
  ) {
    return {
      action: 'SCROLL_DOWN',
      scrollAmount: 'normal',
      actionTag: 'SCROLL_DOWN',
      balloonProcessingText: 'Scrolling down... ✨',
      balloonSuccessText: 'Scrolled down! ⬇️',
      speechReply: 'Scrolling down.'
    };
  }

  if (lower.includes('scroll up slowly') || lower.includes('scroll up a little')) {
    return {
      action: 'SCROLL_UP',
      scrollAmount: 'small',
      actionTag: 'SCROLL_UP',
      balloonProcessingText: 'Scrolling up gently... ✨',
      balloonSuccessText: 'Scrolled up a little! ⬆️',
      speechReply: 'Scrolling up slowly.'
    };
  }

  if (
    lower.includes('scroll up') ||
    lower.includes('పైకి స్క్రోల్') ||
    lower.includes('ऊपर स्क्रॉल')
  ) {
    return {
      action: 'SCROLL_UP',
      scrollAmount: 'normal',
      actionTag: 'SCROLL_UP',
      balloonProcessingText: 'Scrolling up... ✨',
      balloonSuccessText: 'Scrolled up! ⬆️',
      speechReply: 'Scrolling up.'
    };
  }

  // =========================================================================
  // 4. VOICE-CONTROLLED CART OPERATIONS (Section 5)
  // =========================================================================
  if (
    lower.includes('how much is my total') ||
    lower.includes('what is my total') ||
    lower.includes('cart total') ||
    lower.includes('how much total') ||
    lower.includes('what is total') ||
    lower.includes('మొత్తం ఎంత') ||
    lower.includes('कुल कितना')
  ) {
    return {
      action: 'CART_TOTAL',
      actionTag: 'CART_TOTAL',
      balloonProcessingText: 'Calculating cart total... ✨',
      balloonSuccessText: `Cart Total: ₹${cartTotal} (${itemCount} items) 🛒`,
      speechReply: `Your cart total is ₹${cartTotal} for ${itemCount} items.`
    };
  }

  if (
    lower.includes('clear my cart') ||
    lower.includes('empty my cart') ||
    lower.includes('clear cart') ||
    lower.includes('కార్ట్ క్లియర్') ||
    lower.includes('టోకరీ ఖాలీ')
  ) {
    return {
      action: 'CART_CLEAR',
      actionTag: 'CART_CLEAR',
      balloonProcessingText: 'Clearing your cart... ✨',
      balloonSuccessText: 'Your cart has been cleared! 🗑️',
      speechReply: 'Your cart has been cleared.'
    };
  }

  // Remove specific item from cart
  if (
    lower.startsWith('remove') ||
    lower.includes('delete from cart') ||
    lower.includes('remove from my cart') ||
    lower.includes('remove from cart')
  ) {
    const itemQuery = lower
      .replace(/remove|from my cart|from cart|delete/gi, '')
      .trim();

    const matchedCartItem = cartItems.find(item => 
      item.name.toLowerCase().includes(itemQuery) ||
      itemQuery.includes(item.name.toLowerCase())
    );

    if (matchedCartItem) {
      return {
        action: 'CART_REMOVE',
        productName: matchedCartItem.name,
        query: matchedCartItem.id,
        actionTag: 'CART_REMOVE',
        balloonProcessingText: `Removing ${matchedCartItem.name}... ✨`,
        balloonSuccessText: `Removed ${matchedCartItem.name} from cart! ✅`,
        speechReply: `Removed ${matchedCartItem.name} from your cart.`
      };
    }
  }

  // Increase quantity (e.g., "increase rice quantity", "increase first item's quantity")
  if (lower.includes('increase') || lower.includes('add more')) {
    if (lower.includes('first item') && cartItems.length > 0) {
      const firstItem = cartItems[0];
      return {
        action: 'CART_INCREASE',
        index: 0,
        query: firstItem.id,
        productName: firstItem.name,
        actionTag: 'CART_UPDATE',
        balloonProcessingText: `Increasing ${firstItem.name}... ✨`,
        balloonSuccessText: `Updated ${firstItem.name} quantity to ${firstItem.quantity + 1}! ✅`,
        speechReply: `Increased ${firstItem.name} quantity to ${firstItem.quantity + 1}.`
      };
    }

    const matchedCartItem = cartItems.find(item => lower.includes(item.name.toLowerCase()) || lower.includes('rice') && item.name.toLowerCase().includes('rice') || lower.includes('milk') && item.name.toLowerCase().includes('milk') || lower.includes('atta') && item.name.toLowerCase().includes('atta'));
    if (matchedCartItem) {
      return {
        action: 'CART_INCREASE',
        query: matchedCartItem.id,
        productName: matchedCartItem.name,
        actionTag: 'CART_UPDATE',
        balloonProcessingText: `Increasing ${matchedCartItem.name}... ✨`,
        balloonSuccessText: `Updated ${matchedCartItem.name} quantity to ${matchedCartItem.quantity + 1}! ✅`,
        speechReply: `Increased ${matchedCartItem.name} quantity to ${matchedCartItem.quantity + 1}.`
      };
    }
  }

  // Decrease quantity (e.g., "decrease milk quantity")
  if (lower.includes('decrease') || lower.includes('reduce')) {
    const matchedCartItem = cartItems.find(item => lower.includes(item.name.toLowerCase()) || lower.includes('milk') && item.name.toLowerCase().includes('milk') || lower.includes('rice') && item.name.toLowerCase().includes('rice'));
    if (matchedCartItem) {
      const newQty = Math.max(0, matchedCartItem.quantity - 1);
      return {
        action: 'CART_DECREASE',
        query: matchedCartItem.id,
        productName: matchedCartItem.name,
        actionTag: 'CART_UPDATE',
        balloonProcessingText: `Decreasing ${matchedCartItem.name}... ✨`,
        balloonSuccessText: newQty === 0 ? `Removed ${matchedCartItem.name}! ✅` : `Updated ${matchedCartItem.name} quantity to ${newQty}! ✅`,
        speechReply: newQty === 0 ? `Removed ${matchedCartItem.name} from your cart.` : `Decreased ${matchedCartItem.name} quantity to ${newQty}.`
      };
    }
  }

  // =========================================================================
  // 5. VOICE-CONTROLLED PRODUCT NAVIGATION & SEARCH (Section 3 & 4)
  // =========================================================================
  if (
    lower.includes('show products in this shop') ||
    lower.includes('show shop products') ||
    lower.includes('show products')
  ) {
    return {
      action: 'SHOW_SHOP_PRODUCTS',
      actionTag: 'SHOP_PRODUCTS',
      balloonProcessingText: 'Showing shop products... ✨',
      balloonSuccessText: `Showing products from ${activeShop.name}! 🛍️`,
      speechReply: `Here are the products available at ${activeShop.name}.`
    };
  }

  if (
    lower.includes('open the first product') ||
    lower.includes('open first product') ||
    lower.includes('first product') ||
    lower.includes('మొదటి ఉత్పత్తి') ||
    lower.includes('पहला उत्पाद')
  ) {
    const firstProd = shopProducts[0];
    return {
      action: 'OPEN_PRODUCT_BY_INDEX',
      index: 0,
      productName: firstProd?.name || 'Aashirvaad Atta',
      actionTag: 'OPEN_PRODUCT',
      balloonProcessingText: `Opening ${firstProd?.name || 'first product'}... ✨`,
      balloonSuccessText: `Selected 1x ${firstProd?.name || 'product'}! ✅`,
      speechReply: `Selected ${firstProd?.name || 'first product'} from ${activeShop.name}.`
    };
  }

  if (
    lower.includes('open the second product') ||
    lower.includes('open second product') ||
    lower.includes('second product') ||
    lower.includes('రెండవ ఉత్పత్తి') ||
    lower.includes('दूसरा उत्पाद')
  ) {
    const secondProd = shopProducts[1] || shopProducts[0];
    return {
      action: 'OPEN_PRODUCT_BY_INDEX',
      index: 1,
      productName: secondProd?.name || 'Freedom Sunflower Oil',
      actionTag: 'OPEN_PRODUCT',
      balloonProcessingText: `Opening ${secondProd?.name || 'second product'}... ✨`,
      balloonSuccessText: `Selected 1x ${secondProd?.name || 'product'}! ✅`,
      speechReply: `Selected ${secondProd?.name || 'second product'} from ${activeShop.name}.`
    };
  }

  if (
    lower.includes('show rice') ||
    lower.includes('find wheat') ||
    lower.includes('search for cooking oil') ||
    lower.includes('show milk') ||
    lower.includes('find biscuits') ||
    lower.includes('show available vegetables') ||
    lower.startsWith('show ') ||
    lower.startsWith('find ') ||
    lower.startsWith('search ') ||
    lower.includes('చూపించు') ||
    lower.includes('వెతుకు') ||
    lower.includes('दिखाओ') ||
    lower.includes('खोजो')
  ) {
    let cleanQuery = lower
      .replace(/show available|search for|find|show me|show|search|చూపించు|వెతుకు|दिखाओ|खोजो/gi, '')
      .replace(/products|items/gi, '')
      .trim();

    if (!cleanQuery && lower.includes('rice')) cleanQuery = 'rice';
    if (!cleanQuery && lower.includes('oil')) cleanQuery = 'oil';
    if (!cleanQuery && lower.includes('milk')) cleanQuery = 'milk';
    if (!cleanQuery && lower.includes('atta')) cleanQuery = 'atta';

    if (cleanQuery) {
      return {
        action: 'SEARCH_PRODUCT',
        query: cleanQuery,
        actionTag: 'SEARCH',
        balloonProcessingText: `Searching for ${cleanQuery}... ✨`,
        balloonSuccessText: `Showing ${cleanQuery} products! 🔍`,
        speechReply: `Here are the available ${cleanQuery} products.`
      };
    }
  }

  // =========================================================================
  // 6. MULTI-ITEM OR SINGLE-ITEM CART ADDITIONS (e.g. "Add 2 kg rice", Telugu phrase)
  // =========================================================================
  const groceryCategories = [
    {
      keywords: ['rice', 'రైస్', 'బియ్యం', 'బాస్మతి', 'चावल', 'basmati', 'sona masoori'],
      find: () => shopProducts.find(p => p.tags.includes('rice') || p.name.toLowerCase().includes('rice')) || shopProducts[2]
    },
    {
      keywords: ['milk', 'పాలు', 'మిల్క్', 'दूध', 'heritage'],
      find: () => shopProducts.find(p => p.tags.includes('milk') || p.name.toLowerCase().includes('milk')) || shopProducts[4]
    },
    {
      keywords: ['atta', 'wheat', 'పిండి', 'గోధుమ', 'आटा', 'ashirvaad'],
      find: () => shopProducts.find(p => p.tags.includes('atta') || p.name.toLowerCase().includes('atta')) || shopProducts[0]
    },
    {
      keywords: ['oil', 'sunflower', 'నూనె', 'సన్‌ఫ్లవర్', 'तेल', 'freedom'],
      find: () => shopProducts.find(p => p.tags.includes('oil') || p.name.toLowerCase().includes('oil')) || shopProducts[1]
    },
    {
      keywords: ['dal', 'toor', 'కందిపప్పు', 'పప్పు', 'దాల్', 'दाल'],
      find: () => shopProducts.find(p => p.tags.includes('dal') || p.name.toLowerCase().includes('dal')) || shopProducts[3]
    },
    {
      keywords: ['biscuit', 'biscuits', 'బిస్కెట్లు', 'बिस्कुट', 'parle', 'marie'],
      find: () => shopProducts.find(p => p.tags.includes('biscuit') || p.name.toLowerCase().includes('biscuit'))
    },
    {
      keywords: ['sugar', 'పంచదార', 'చెక్కెర', 'चीनी'],
      find: () => shopProducts.find(p => p.tags.includes('sugar') || p.name.toLowerCase().includes('sugar'))
    }
  ];

  const extractQuantity = (snippet: string): number => {
    const match = snippet.match(/(\d+)\s*(kg|kilo|kilos|l|litre|litres|gm|కేజీ|లీటర్)?/i);
    if (match && match[1]) {
      return parseInt(match[1], 10) || 1;
    }
    if (snippet.includes('two') || snippet.includes('రెండు') || snippet.includes('दो')) return 2;
    if (snippet.includes('three') || snippet.includes('మూడు') || snippet.includes('तीन')) return 3;
    if (snippet.includes('four') || snippet.includes('నాలుగు') || snippet.includes('चार')) return 4;
    return 1;
  };

  const matchedItems: { product: Product; quantity: number }[] = [];

  // Match items from speech
  for (const prod of shopProducts) {
    const nameL = prod.name.toLowerCase();
    const nameTeL = (prod.nameTe || '').toLowerCase();
    if (lower.includes(nameL) || (nameTeL && lower.includes(nameTeL))) {
      const idx = lower.indexOf(nameL);
      const surrounding = lower.slice(Math.max(0, idx - 25), idx + nameL.length + 15);
      const q = extractQuantity(surrounding);
      matchedItems.push({ product: prod, quantity: q });
    }
  }

  if (matchedItems.length === 0) {
    for (const cat of groceryCategories) {
      const hasKeyword = cat.keywords.some(kw => lower.includes(kw));
      if (hasKeyword) {
        const prod = cat.find();
        if (prod && !matchedItems.some(m => m.product.id === prod.id)) {
          const matchedKw = cat.keywords.find(kw => lower.includes(kw)) || '';
          const idx = lower.indexOf(matchedKw);
          const surrounding = lower.slice(Math.max(0, idx - 25), idx + matchedKw.length + 15);
          const q = extractQuantity(surrounding);
          matchedItems.push({ product: prod, quantity: q });
        }
      }
    }
  }

  if (matchedItems.length > 0) {
    const summaryList = matchedItems
      .map(m => `${m.quantity}x ${m.product.name}`)
      .join(', ');

    const speech = language === 'TE'
      ? `${matchedItems.map(m => `${m.quantity} ${m.product.nameTe || m.product.name}`).join(' మరియు ')} మీ బుట్టలో చేర్చబడ్డాయి.`
      : language === 'HI'
      ? `${matchedItems.map(m => `${m.quantity} ${m.product.name}`).join(' और ')} आपकी टोकरी में जोड़ दिया गया है।`
      : `Added ${matchedItems.map(m => `${m.quantity} of ${m.product.name}`).join(' and ')} to your cart.`;

    return {
      action: 'CART_ADD',
      items: matchedItems,
      actionTag: 'CART_ADD',
      balloonProcessingText: 'Adding products to your cart... ✨',
      balloonSuccessText: `Added ${summaryList}! ✅`,
      speechReply: speech
    };
  }

  // =========================================================================
  // 7. GREETING OR GENERAL FALLBACK
  // =========================================================================
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('నమస్కారం') || lower.includes('హలో') || lower.includes('नमस्ते')) {
    return {
      action: 'GREETING',
      actionTag: 'GREETING',
      balloonProcessingText: 'Ready to help... ✨',
      balloonSuccessText: 'How can I help you today? ✨',
      speechReply: language === 'TE'
        ? 'నమస్కారం! నేను మీ కిరాణా సహాయకుడిని. సరుకులు వెతకడానికి లేదా దుకాణాలు తెరవడానికి నాతో మాట్లాడండి.'
        : 'Hello! I am your Kirana Connect AI companion. Ask me to open a shop, scroll, or add groceries.'
    };
  }

  // Fallback: Product search for the spoken phrase
  return {
    action: 'SEARCH_PRODUCT',
    query: lower,
    actionTag: 'SEARCH',
    balloonProcessingText: `Searching for "${rawText}"... ✨`,
    balloonSuccessText: `Showing results for "${rawText}"! 🔍`,
    speechReply: `Searching products for ${rawText}.`
  };
}
