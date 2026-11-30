'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Category } from '../types/product';

export type Language = 'EN' | 'TE' | 'HI';

export interface Translations {
  [key: string]: {
    EN: string;
    TE: string;
    HI: string;
  };
}

export const DICTIONARY: Translations = {
  // Top Navbar
  'nav.delivery_speed': {
    EN: '⚡ 25-Min Delivery',
    TE: '⚡ 25-నిమిషాల డెలివరీ',
    HI: '⚡ 25-मिनट डिलीवरी'
  },
  'nav.counter_packing': {
    EN: 'Direct counter packing from your neighbourhood Kirana store',
    TE: 'మీ పరిసర కిరాణా దుకాణం కౌంటర్ నుండి నేరుగా ప్యాకింగ్',
    HI: 'आपकी नजदीकी किराना दुकान के काउंटर से सीधी पैकिंग'
  },
  'nav.store_login': {
    EN: 'Store Login',
    TE: 'దుకాణం లాగిన్',
    HI: 'दुकान लॉगिन'
  },
  'nav.admin': {
    EN: 'Admin',
    TE: 'అడ్మిన్',
    HI: 'व्यवस्थापक'
  },
  'nav.delivering_to': {
    EN: 'Delivering to:',
    TE: 'డెలివరీ చిరునామా:',
    HI: 'डिलीवरी स्थान:'
  },
  'nav.search_placeholder': {
    EN: "Search staples or say 'రైస్, ఆయిల్, పప్పు' in EN / TE / HI...",
    TE: "సరుకులు వెతకండి లేదా 'బియ్యం, నూనె, కందిపప్పు' అని చెప్పండి...",
    HI: "किराना सामान खोजें या 'चावल, तेल, दाल' बोलकर खोजें..."
  },
  'nav.explore_stores': {
    EN: 'Explore Stores',
    TE: 'కిరాణా దుకాణాలు',
    HI: 'किराना दुकानें'
  },
  'nav.daily_essentials': {
    EN: 'Daily Essentials',
    TE: 'రోజువారీ సరుకులు',
    HI: 'दैनिक जरूरतें'
  },
  'nav.my_orders': {
    EN: 'My Kirana Orders',
    TE: 'నా కిరాణా ఆర్డర్లు',
    HI: 'मेरे किराना आर्डर'
  },
  'nav.partner_with_us': {
    EN: 'Partner with Us',
    TE: 'కిరాణా భాగస్వామ్యం',
    HI: 'दुकानदार पार्टनर बनें'
  },
  'nav.basket': {
    EN: 'Basket',
    TE: 'బుట్ట',
    HI: 'टोकरी'
  },
  'nav.voice_cta': {
    EN: 'Speak to Order',
    TE: 'మాట్లాడి ఆర్డర్ చేయండి',
    HI: 'बोलकर आर्डर करें'
  },

  // Home Hero
  'home.hero_badge': {
    EN: 'Hyperlocal Voice Commerce for Real Kiranas',
    TE: 'స్థానిక కిరాణా కోసం స్మార్ట్ వాయిస్ కామర్స్',
    HI: 'स्थानीय किराना के लिए स्मार्ट वॉइस कॉमर्स'
  },
  'home.hero_title_1': {
    EN: 'Your Neighbourhood Kirana,',
    TE: 'మీ పరిసరాల కిరాణా,',
    HI: 'आपकी अपनी किराना दुकान,'
  },
  'home.hero_title_2': {
    EN: 'Just a Voice Away.',
    TE: 'కేవలం ఒక మాట దూరంలో.',
    HI: 'सिर्फ एक आवाज़ दूर।'
  },
  'home.hero_subtitle': {
    EN: 'Skip the dark stores. Connect directly to trusted family-run Kirana stores in your lane with instant voice ordering in Telugu, Hindi & English.',
    TE: 'గిడ్డంగుల యాప్‌లను వదిలివేయండి. మీ వీధిలోని నమ్మకమైన కిరాణా దుకాణాలతో తెలుగు, హిందీ మరియు ఇంగ్లీషులో మాట్లాడి ఆర్డర్ చేయండి.',
    HI: 'बड़ी कंपनियों के गोदामों को छोड़ें। अपनी गली के भरोसेमंद किराना दुकानदारों से तेलुगु, हिन्दी और अंग्रेजी में बोलकर तुरंत आर्डर करें।'
  },
  'home.tap_to_speak': {
    EN: 'Tap to Speak Grocery List',
    TE: 'సరుకుల జాబితా మాట్లాడండి',
    HI: 'सामान की लिस्ट बोलें'
  },
  'home.browse_stores': {
    EN: 'Browse 18 Verified Stores',
    TE: '18 స్థానిక దుకాణాలను చూడండి',
    HI: '18 सत्यापित दुकानें देखें'
  },
  'home.try_saying': {
    EN: 'Try saying in Telugu, Hindi or English:',
    TE: 'ఈ విధంగా తెలుగు, హిందీ లేదా ఇంగ్లీషులో మాట్లాడండి:',
    HI: 'तेलुगु, हिन्दी या अंग्रेजी में बोलने का प्रयास करें:'
  },
  'home.aisles_title': {
    EN: 'Browse Daily Essential Aisles',
    TE: 'రోజువారీ నిత్యావసర విభాగాలు',
    HI: 'दैनिक आवश्यक किराना विभाग'
  },
  'home.aisles_subtitle': {
    EN: 'Fresh groceries packed straight from the store shelves',
    TE: 'దుకాణాల అరల నుండి నేరుగా ప్యాక్ చేయబడిన తాజా సరుకులు',
    HI: 'दुकान की अलमारियों से सीधे पैक किया गया ताजा सामान'
  },
  'home.trusted_kiranas': {
    EN: 'Trusted Neighbourhood Kiranas',
    TE: 'నమ్మకమైన పరిసర కిరాణా దుకాణాలు',
    HI: 'भरोसेमंद नजदीकी किराना दुकानें'
  },
  'home.see_all_stores': {
    EN: 'See All 18 Stores',
    TE: 'మొత్తం 18 దుకాణాలు చూడండి',
    HI: 'सभी 18 दुकानें देखें'
  },
  'home.trending_staples': {
    EN: 'Trending Neighbourhood Staples',
    TE: 'ప్రజాదరణ పొందిన నిత్యావసర సరుకులు',
    HI: 'लोकप्रिय दैनिक घरेलू सामान'
  },
  'home.add': {
    EN: 'ADD +',
    TE: 'జతచేయి +',
    HI: 'जोड़ें +'
  },
  'home.in_basket': {
    EN: 'in basket',
    TE: 'బుట్టలో ఉంది',
    HI: 'टोकरी में'
  },
  'home.how_it_works': {
    EN: 'How Voice Shopping Works',
    TE: 'వాయిస్ షాపింగ్ ఎలా పనిచేస్తుంది',
    HI: 'वॉइस शॉपिंग कैसे काम करता है'
  },

  // Shops Directory
  'shops.title': {
    EN: 'Neighbourhood Kirana Directory',
    TE: 'పరిసర కిరాణా దుకాణాల జాబితా',
    HI: 'नजदीकी किराना दुकान निर्देशिका'
  },
  'shops.subtitle': {
    EN: '18 verified family-owned Kirana stores delivering to your doorstep within 15 to 30 minutes',
    TE: '15 నుండి 30 నిమిషాల్లో మీ ఇంటి వద్దకే డెలివరీ చేసే 18 స్థానిక కిరాణా దుకాణాలు',
    HI: '15 से 30 मिनट में आपके घर तक डिलीवरी करने वाली 18 सत्यापित किराना दुकानें'
  },
  'shops.partner_cta': {
    EN: 'Partner Your Kirana',
    TE: 'మీ దుకాణాన్ని నమోదు చేయండి',
    HI: 'अपनी दुकान रजिस्टर करें'
  },
  'shops.search_placeholder': {
    EN: 'Search Kirana by store name, owner or street...',
    TE: 'దుకాణం పేరు, యజమాని లేదా వీధి పేరుతో వెతకండి...',
    HI: 'दुकान का नाम, मालिक या सड़क के नाम से खोजें...'
  },
  'shops.sort_nearest': {
    EN: 'Nearest First (Distance)',
    TE: 'సమీపంలోనివి మొదట (దూరం)',
    HI: 'निकटतम पहले (दूरी)'
  },
  'shops.sort_rating': {
    EN: 'Top Rated (4.8+ ★)',
    TE: 'ఉత్తమ రేటింగ్ (4.8+ ★)',
    HI: 'उच्चतम रेटिंग (4.8+ ★)'
  },
  'shops.sort_speed': {
    EN: 'Fastest Delivery (15-20m)',
    TE: 'అత్యంత వేగవంతమైన డెలివరీ',
    HI: 'सबसे तेज़ डिलीवरी (15-20 मिनट)'
  },
  'shops.filter_all': {
    EN: 'All Stores (18)',
    TE: 'అన్ని దుకాణాలు (18)',
    HI: 'सभी दुकानें (18)'
  },
  'shops.filter_open': {
    EN: '● Open Now',
    TE: '● ఇప్పుడు తెరిచి ఉంది',
    HI: '● अभी खुला है'
  },
  'shops.filter_near': {
    EN: 'Under 1 km',
    TE: '1 కి.మీ లోపు',
    HI: '1 किमी के भीतर'
  },
  'shops.filter_rating': {
    EN: 'Rating 4.5+ ★',
    TE: 'రేటింగ్ 4.5+ ★',
    HI: 'रेटिंग 4.5+ ★'
  },
  'shops.filter_free': {
    EN: 'Free Delivery',
    TE: 'ఉచిత డెలివరీ',
    HI: 'मुफ़्त डिलीवरी'
  },
  'shops.filter_verified': {
    EN: 'Verified Partner',
    TE: 'ధృవీకరించబడిన భాగస్వామి',
    HI: 'सत्यापित पार्टनर'
  },
  'shops.browse_aisles': {
    EN: 'Browse Aisles & Order',
    TE: 'సరుకులు చూసి ఆర్డర్ చేయండి',
    HI: 'सामान देखें और आर्डर करें'
  },
  'shops.radar_title': {
    EN: 'Hyperlocal Delivery Radar',
    TE: 'స్థానిక డెలివరీ రాడార్',
    HI: 'लोकल डिलीवरी रडार'
  },
  'shops.live_zone': {
    EN: 'Live Zone: Madhapur',
    TE: 'లైవ్ ప్రాంతం: మాదాపూర్',
    HI: 'लाइव क्षेत्र: माधापुर'
  },
  'shops.zone_status': {
    EN: '📍 You are in the 15-min instant delivery zone',
    TE: '📍 మీరు 15-నిమిషాల వేగవంతమైన డెలివరీ పరిధిలో ఉన్నారు',
    HI: '📍 आप 15-मिनट की त्वरित डिलीवरी क्षेत्र में हैं'
  },

  // Storefront Catalog
  'storefront.serving_since': {
    EN: 'Serving your lane since 1998',
    TE: '1998 నుండి మీ ప్రాంతానికి సేవలు అందిస్తోంది',
    HI: '1998 से आपकी सेवा में समर्पित'
  },
  'storefront.verified_kirana': {
    EN: '● Verified Kirana',
    TE: '● ధృవీకరించబడిన కిరాణా',
    HI: '● सत्यापित किराना'
  },
  'storefront.aisles_heading': {
    EN: 'Store Aisles & Shelves',
    TE: 'దుకాణ విభాగాలు & అరలు',
    HI: 'दुकान के विभाग और शेल्फ़'
  },
  'storefront.all_staples': {
    EN: 'All Store Staples',
    TE: 'అన్ని నిత్యావసర సరుకులు',
    HI: 'सभी आवश्यक सामान'
  },
  'storefront.voice_title': {
    EN: 'Voice Ordering Available',
    TE: 'వాయిస్ ఆర్డరింగ్ అందుబాటులో ఉంది',
    HI: 'वॉइस आर्डर उपलब्ध है'
  },
  'storefront.voice_desc': {
    EN: 'Dictate your grocery list in Telugu, Hindi, or English.',
    TE: 'మీ సరుకుల జాబితాను తెలుగు, హిందీ లేదా ఇంగ్లీషులో మాట్లాడండి.',
    HI: 'अपनी सामान की सूची तेलुगु, हिन्दी या अंग्रेजी में बोलें।'
  },
  'storefront.voice_btn': {
    EN: 'Start Voice Order for this Store',
    TE: 'ఈ దుకాణంలో వాయిస్ ఆర్డర్ ప్రారంభించండి',
    HI: 'इस दुकान के लिए वॉइस आर्डर शुरू करें'
  },
  'storefront.khata_title': {
    EN: 'Monthly Kirana Khata',
    TE: 'నెలవారీ కిరాణా ఖాతా',
    HI: 'मासिक किराना खाता'
  },
  'storefront.khata_desc': {
    EN: 'Order daily on credit. Settle on the 1st of every month.',
    TE: 'రోజూ సరుకులు కొని, ప్రతినెల 1వ తేదీన ఖాతా చెల్లించండి.',
    HI: 'रोजाना उधारी पर सामान लें, हर महीने की 1 तारीख को चुकता करें।'
  },
  'storefront.khata_btn': {
    EN: 'Request Khata Account',
    TE: 'ఖాతా ఖాతాను అభ్యర్థించండి',
    HI: 'खाता सुविधा का अनुरोध करें'
  },

  // Cart & Checkout
  'cart.review_basket': {
    EN: 'Review Your Kirana Basket',
    TE: 'మీ కిరాణా బుట్టను సమీక్షించండి',
    HI: 'अपनी किराना टोकरी की समीक्षा करें'
  },
  'cart.single_store_guarantee': {
    EN: 'Single-Store Local Guarantee',
    TE: 'ఒకే దుకాణం స్థానిక హామీ',
    HI: 'एकल दुकान स्थानीय गारंटी'
  },
  'cart.single_store_desc': {
    EN: 'All items are hand-packed directly from your selected Kirana store (0.4 km away). Zero multi-warehouse mixing. Guaranteed fresh neighbourhood stock delivered in 20-25 minutes.',
    TE: 'అన్ని వస్తువులు మీరు ఎంచుకున్న కిరాణా దుకాణం నుండి నేరుగా ప్యాక్ చేయబడతాయి. గిడ్డంగుల కలయిక ఉండదు. 20-25 నిమిషాల్లో తాజా సరుకులు అందుతాయి.',
    HI: 'सभी सामान सीधे आपकी चुनी हुई किराना दुकान से पैक किए जाते हैं। 20-25 मिनट में ताजा घरेलू सामान आपके घर पहुंचेगा।'
  },
  'cart.packaging_notes': {
    EN: 'Delivery & Packaging Notes',
    TE: 'డెలివరీ & ప్యాకింగ్ సూచనలు',
    HI: 'डिलीवरी और पैकेजिंग निर्देश'
  },
  'cart.no_bell': {
    EN: 'Avoid ringing bell (Baby sleeping / Work call)',
    TE: 'కాలింగ్ బెల్ కొట్టవద్దు (పిల్లలు నిద్రపోతున్నారు / పనిలో ఉన్నారు)',
    HI: 'घंटी न बजाएं (बच्चा सो रहा है / काम में व्यस्त हैं)'
  },
  'cart.leave_door': {
    EN: 'Leave groceries at front door / security desk',
    TE: 'సరుకులను గుమ్మం వద్ద లేదా సెక్యూరిటీ వద్ద ఉంచండి',
    HI: 'सामान दरवाजे पर या सुरक्षा गार्ड के पास छोड़ दें'
  },
  'cart.call_arrival': {
    EN: 'Call my phone upon arrival at building gate',
    TE: 'గేట్ వద్దకు వచ్చినప్పుడు నా ఫోన్‌కు కాల్ చేయండి',
    HI: 'गेट पर पहुंचकर मेरे फोन पर कॉल करें'
  },
  'cart.eco_bag': {
    EN: 'Eco-friendly paper / reusable cloth bag preferred',
    TE: 'పర్యావరణ అనుకూల కాగితపు లేదా గుడ్డ సంచి ఉపయోగించండి',
    HI: 'पर्यावरण अनुकूल कागज या कपड़े की थैली का उपयोग करें'
  },
  'cart.bill_summary': {
    EN: 'Order Bill Summary',
    TE: 'ఆర్డర్ బిల్లు సారాంశం',
    HI: 'आर्डर बिल विवरण'
  },
  'cart.items_total': {
    EN: 'Items Total',
    TE: 'సరుకుల మొత్తం',
    HI: 'सामान का कुल मूल्य'
  },
  'cart.delivery_fee': {
    EN: 'Local Delivery Partner Fee',
    TE: 'స్థానిక డెలివరీ రుసుము',
    HI: 'स्थानीय डिलीवरी शुल्क'
  },
  'cart.free_delivery': {
    EN: 'FREE (Above ₹500)',
    TE: 'ఉచితం (₹500 పైన)',
    HI: 'मुफ़्त (₹500 से अधिक पर)'
  },
  'cart.platform_fee': {
    EN: 'Platform & AI Voice Ordering Fee',
    TE: 'ప్లాట్‌ఫామ్ & వాయిస్ ఫీజు',
    HI: 'प्लेटफॉर्म और वॉइस शुल्क'
  },
  'cart.to_pay': {
    EN: 'To Pay',
    TE: 'చెల్లించాల్సిన మొత్తం',
    HI: 'कुल भुगतान'
  },
  'cart.proceed_btn': {
    EN: 'Proceed to Delivery & Payment',
    TE: 'చెల్లింపుకు కొనసాగించండి',
    HI: 'डिलीवरी और भुगतान के लिए आगे बढ़ें'
  },

  // Checkout
  'checkout.title': {
    EN: 'Delivery & Payment',
    TE: 'డెలివరీ & చెల్లింపు',
    HI: 'डिलीवरी और भुगतान'
  },
  'checkout.customer_address': {
    EN: 'Customer & Delivery Address',
    TE: 'కస్టమర్ & డెలివరీ చిరునామా',
    HI: 'ग्राहक और डिलीवरी का पता'
  },
  'checkout.payment_options': {
    EN: 'Payment Options',
    TE: 'చెల్లింపు పద్ధతులు',
    HI: 'भुगतान विकल्प'
  },
  'checkout.upi_title': {
    EN: 'Direct Kirana Counter QR Code Scan (Instant UPI)',
    TE: 'కిరాణా కౌంటర్ క్యూఆర్ కోడ్ స్కాన్ (తక్షణ UPI)',
    HI: 'दुकान के काउंटर का क्यूआर कोड स्कैन (त्वरित UPI)'
  },
  'checkout.upi_desc': {
    EN: "Pay via GPay, PhonePe or Paytm directly to store owner's bank account with 0% platform surcharge.",
    TE: 'గూగుల్ పే, ఫోన్‌పే లేదా పేటీఎం ద్వారా దుకాణదారునికి నేరుగా 0% రుసుముతో చెల్లించండి.',
    HI: 'गूगल पे, फोनपे या पेटीएम से सीधे दुकानदार के खाते में 0% अतिरिक्त शुल्क के भुगतान करें।'
  },
  'checkout.cod_title': {
    EN: 'Cash on Delivery',
    TE: 'క్యాష్ ఆన్ డెలివరీ (నగదు చెల్లింపు)',
    HI: 'कैश ऑन डिलीवरी (नकद भुगतान)'
  },
  'checkout.cod_desc': {
    EN: 'Pay physical cash directly to the Kirana delivery boy at your doorstep.',
    TE: 'మీ గుమ్మం వద్ద డెలివరీ బాయ్‌కి నేరుగా నగదు చెల్లించండి.',
    HI: 'घर पर डिलीवरी बॉय को सीधे नकद भुगतान करें।'
  },
  'checkout.khata_title': {
    EN: 'Monthly Kirana Khata Account',
    TE: 'నెలవారీ కిరాణా ఖాతా పద్దు',
    HI: 'मासिक किराना खाता बही'
  },
  'checkout.khata_desc': {
    EN: 'Record to your monthly notebook ledger. Settle balance on the 1st of the month.',
    TE: 'మీ నెలవారీ ఖాతా పుస్తకంలో నమోదు చేయండి. ప్రతినెల 1వ తేదీన చెల్లించండి.',
    HI: 'अपने मासिक बही-खाते में दर्ज करें। महीने की 1 तारीख को भुगतान करें।'
  },
  'checkout.confirm_btn': {
    EN: 'Place Order with Store',
    TE: 'దుకాణంలో ఆర్డర్ ఖరారు చేయండి',
    HI: 'दुकान में आर्डर दर्ज करें'
  },

  // Customer Profile & Khata Ledger
  'profile.title': {
    EN: 'Customer Profile & Khata Ledger',
    TE: 'కస్టమర్ ప్రొఫైల్ & కిరాణా ఖాతా లెడ్జర్',
    HI: 'ग्राहक प्रोफ़ाइल और किराना खाता बही'
  },
  'profile.subtitle': {
    EN: 'Manage your delivery address, local store khata notebook, and past grocery orders',
    TE: 'మీ డెలివరీ చిరునామా, స్థానిక కిరాణా ఖాతా పుస్తకం మరియు గత ఆర్డర్లను నిర్వహించండి',
    HI: 'अपना डिलीवरी पता, स्थानीय किराना खाता बही और पिछले आर्डर प्रबंधित करें'
  },
  'profile.saved_addresses': {
    EN: 'Saved Delivery Addresses',
    TE: 'భద్రపరచిన డెలివరీ చిరునామాలు',
    HI: 'सहेजे गए डिलीवरी पते'
  },
  'profile.add_new_address': {
    EN: '+ Add New Address',
    TE: '+ కొత్త చిరునామా జోడించండి',
    HI: '+ नया पता जोड़ें'
  },
  'profile.default_badge': {
    EN: 'Default Home',
    TE: 'ప్రధాన నివాసం',
    HI: 'प्राथमिक घर'
  },
  'profile.khata_heading': {
    EN: 'Kirana Khata (Monthly Notebook Account)',
    TE: 'కిరాణా ఖాతా (నెలవారీ పద్దు పుస్తకం)',
    HI: 'किराना खाता (मासिक बही-खाता)'
  },
  'profile.khata_active_badge': {
    EN: 'Active Khata Partner',
    TE: 'యాక్టివ్ ఖాతా భాగస్వామి',
    HI: 'सक्रिय खाता पार्टनर'
  },
  'profile.khata_limit': {
    EN: 'Approved Monthly Credit Limit:',
    TE: 'ఆమోదించబడిన నెలవారీ క్రెడిట్ పరిమితి:',
    HI: 'स्वीकृत मासिक क्रेडिट सीमा:'
  },
  'profile.khata_current_due': {
    EN: 'Current Outstanding Balance:',
    TE: 'ప్రస్తుత చెల్లించవలసిన బకాయి:',
    HI: 'वर्तमान बकाया राशि:'
  },
  'profile.khata_due_date': {
    EN: 'Next Settlement Date: 1st of every month',
    TE: 'తదుపరి చెల్లింపు తేదీ: ప్రతి నెలా 1వ తేదీ',
    HI: 'अगली भुगतान तिथि: प्रत्येक माह की 1 तारीख'
  },
  'profile.khata_clear_btn': {
    EN: 'Settle Khata via Instant UPI',
    TE: 'తక్షణ UPI ద్వారా ఖాతా క్లియర్ చేయండి',
    HI: 'त्वरित UPI से खाता चुकता करें'
  },
  'profile.recent_orders': {
    EN: 'Recent Kirana Orders',
    TE: 'ఇటీవలి కిరాణా ఆర్డర్లు',
    HI: 'हाल के किराना आर्डर'
  },
  'profile.view_tracking': {
    EN: 'Live Tracking →',
    TE: 'లైవ్ ట్రాకింగ్ →',
    HI: 'लाइव ट्रैकिंग →'
  },
  'profile.order_again': {
    EN: 'Re-order Items',
    TE: 'మళ్లీ ఆర్డర్ చేయండి',
    HI: 'फिर से आर्डर करें'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  getProductName: (product: { name: string; nameTe?: string; nameHi?: string }) => string;
  getCategoryName: (category: { name: string; nameTe?: string; nameHi?: string } | string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'EN',
  setLanguage: () => {},
  t: (key: string) => key,
  getProductName: (p) => p.name,
  getCategoryName: (c) => (typeof c === 'string' ? c : c.name)
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('EN');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('kirana_connect_lang') as Language;
      if (saved && (saved === 'EN' || saved === 'TE' || saved === 'HI')) {
        setLanguageState(saved);
        document.documentElement.lang = saved.toLowerCase();
      }
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('kirana_connect_lang', lang);
      document.documentElement.lang = lang.toLowerCase();
      window.dispatchEvent(new CustomEvent('kirana_lang_updated', { detail: lang }));
    }
  };

  const t = (key: string): string => {
    const entry = DICTIONARY[key];
    if (!entry) return key;
    return entry[language] || entry.EN || key;
  };

  const getProductName = (product: { name: string; nameTe?: string; nameHi?: string }): string => {
    if (language === 'TE' && product.nameTe) return product.nameTe;
    if (language === 'HI' && product.nameHi) return product.nameHi;
    return product.name;
  };

  const getCategoryName = (category: { name: string; nameTe?: string; nameHi?: string } | string): string => {
    if (typeof category === 'string') {
      // Map category name to translated version if found in dict
      const catKey = `cat.${category.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      if (DICTIONARY[catKey]) {
        return DICTIONARY[catKey][language] || DICTIONARY[catKey].EN;
      }
      return category;
    }
    if (language === 'TE' && category.nameTe) return category.nameTe;
    if (language === 'HI' && category.nameHi) return category.nameHi;
    return category.name;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, getProductName, getCategoryName }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
