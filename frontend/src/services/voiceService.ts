import { GeminiVoiceResponse, MatchedCatalogItem } from '../types/voice';
import { Product } from '../types/product';
import { PRODUCTS_BY_SHOP } from './mockData';

export class VoiceService {
  /**
   * Client-side Gemini prompt parser fallback when backend is offline,
   * or directly connects to FastAPI POST /voice/process.
   */
  public static async parseWithGeminiOrLocal(
    transcript: string,
    language: 'te' | 'hi' | 'en',
    shopId: string
  ): Promise<{ aiResponse: GeminiVoiceResponse; matchedItems: MatchedCatalogItem[]; totalAmount: number; spokenConfirmation: string }> {
    const shopProducts = PRODUCTS_BY_SHOP[shopId] || PRODUCTS_BY_SHOP['shop-01'];
    
    // Normalize language to tag
    const langMap: Record<string, 'te-IN' | 'hi-IN' | 'en-IN'> = {
      te: 'te-IN',
      hi: 'hi-IN',
      en: 'en-IN'
    };
    const langTag = langMap[language] || 'te-IN';
    const normalizedShopId = shopId.replace('-', '_');

    // Attempt FastAPI backend if live
    try {
      const baseUrl = typeof window !== 'undefined'
        ? '/backend-api'
        : (process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '') : 'http://127.0.0.1:8000');
      const res = await fetch(`${baseUrl}/voice/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: transcript, 
          language: langTag, 
          shop_id: normalizedShopId 
        }),
        signal: AbortSignal.timeout(2500)
      });
      if (res.ok) {
        const data = await res.json();
        const matchedItems: MatchedCatalogItem[] = (data.matched_items || []).map((item: any) => {
          const prod: Product = shopProducts.find(p => p.id === item.product_id) || {
            id: item.product_id,
            shopId: shopId,
            name: item.product_name,
            nameTe: '',
            nameHi: '',
            price: item.price,
            unit: item.unit,
            category: 'Groceries',
            image: '/images/products/rice.jpg',
            inStock: item.in_stock,
            stock: item.stock_available,
            description: item.product_name,
            tags: []
          };
          return {
            requestedName: item.product_name,
            quantity: item.requested_quantity,
            unit: item.unit,
            product: prod,
            subtotal: item.item_total
          };
        });

        const totalAmount = data.calculated_total;
        const spokenConfirmation = data.assistant_response || this.generateSpokenConfirmation(matchedItems, totalAmount, language);

        return {
          aiResponse: {
            action: (data.action as any) || 'add_to_cart',
            items: (data.raw_ai_items || []).map((m: any) => ({ 
              product_name: m.product_name, 
              quantity: m.quantity, 
              unit: m.unit 
            }))
          },
          matchedItems,
          totalAmount,
          spokenConfirmation
        };
      }
    } catch {
      // Offline fallback: Use native structured parser
    }

    // Local structured NLP matching
    const matchedItems = this.localNlpExtraction(transcript, shopProducts);
    const totalAmount = matchedItems.reduce((sum, item) => sum + item.subtotal, 0);
    const spokenConfirmation = this.generateSpokenConfirmation(matchedItems, totalAmount, language);

    return {
      aiResponse: {
        action: 'add_to_cart',
        items: matchedItems.map(m => ({ product_name: m.requestedName, quantity: m.quantity, unit: m.unit }))
      },
      matchedItems,
      totalAmount,
      spokenConfirmation
    };
  }

  private static localNlpExtraction(text: string, catalog: Product[]): MatchedCatalogItem[] {
    const lower = text.toLowerCase();
    const items: MatchedCatalogItem[] = [];

    // Dictionary of terms
    const rules = [
      {
        canonical: 'Rice',
        terms: ['బియ్యం', 'రైస్', 'चावल', 'rice', 'sona masoori'],
        defaultUnit: 'kg',
        matcher: (p: Product) => p.tags.some(t => t.includes('rice') || t.includes('బియ్యం')) && !p.name.includes('25 kg')
      },
      {
        canonical: 'Cooking Oil',
        terms: ['నూనె', 'నూనే', 'ఆయిల్', 'तेल', 'oil', 'freedom', 'sunflower'],
        defaultUnit: 'litre',
        matcher: (p: Product) => p.tags.some(t => t.includes('oil') || t.includes('నూనె'))
      },
      {
        canonical: 'Sugar',
        terms: ['పంచదార', 'చక్కెర', 'चीनी', 'sugar', 'panchadara'],
        defaultUnit: 'kg',
        matcher: (p: Product) => p.tags.some(t => t.includes('sugar') || t.includes('పంచదార'))
      },
      {
        canonical: 'Toor Dal',
        terms: ['కందిపప్పు', 'పప్పు', 'तूर दाल', 'toor dal', 'dal'],
        defaultUnit: 'kg',
        matcher: (p: Product) => p.tags.some(t => t.includes('toor dal') || t.includes('కందిపప్పు'))
      },
      {
        canonical: 'Milk',
        terms: ['పాలు', 'మిల్క్', 'दूध', 'milk', 'heritage'],
        defaultUnit: 'litre',
        matcher: (p: Product) => p.tags.some(t => t.includes('milk') || t.includes('పాలు'))
      }
    ];

    const numberWords: Record<string, number> = {
      'ఒక': 1, 'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'అర': 0.5,
      'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'आधा': 0.5,
      'one': 1, 'two': 2, 'three': 3, 'four': 4, 'half': 0.5
    };

    rules.forEach(rule => {
      for (const term of rule.terms) {
        const idx = text.indexOf(term);
        if (idx !== -1) {
          const slice = text.substring(Math.max(0, idx - 25), idx);
          let quantity = 1;

          // Match digit or word
          const digitMatch = slice.match(/(\d+(?:\.\d+)?)/);
          if (digitMatch) {
            quantity = parseFloat(digitMatch[1]) || 1;
          } else {
            for (const [w, val] of Object.entries(numberWords)) {
              if (slice.includes(w)) {
                quantity = val;
                break;
              }
            }
          }

          let unit = rule.defaultUnit;
          if (/లీటర్|litre|liter|लीटर/i.test(slice)) unit = 'litre';
          else if (/కిలో|కేజీ|kg/i.test(slice)) unit = 'kg';

          let matchedProduct = catalog.find(rule.matcher) || catalog[0];
          items.push({
            requestedName: rule.canonical,
            quantity,
            unit,
            product: matchedProduct,
            subtotal: matchedProduct.price * quantity
          });
          break;
        }
      }
    });

    // Default sample if text had no matches
    if (items.length === 0 && catalog.length >= 2) {
      items.push({
        requestedName: 'Rice',
        quantity: 2,
        unit: 'kg',
        product: catalog[0],
        subtotal: catalog[0].price * 2
      });
      items.push({
        requestedName: 'Cooking Oil',
        quantity: 1,
        unit: 'litre',
        product: catalog[3] || catalog[1],
        subtotal: (catalog[3] || catalog[1]).price * 1
      });
    }

    return items;
  }

  public static speak(text: string, language: 'te' | 'hi' | 'en' = 'en'): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (language === 'te') utterance.lang = 'te-IN';
      else if (language === 'hi') utterance.lang = 'hi-IN';
      else utterance.lang = 'en-IN';
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }

  private static generateSpokenConfirmation(items: MatchedCatalogItem[], total: number, lang: string): string {
    const list = items.map(i => `${i.quantity} ${i.unit} of ${i.product.name}`).join(' and ');
    if (lang === 'te') {
      return `మీ ఆర్డర్ గుర్తించబడింది: ${items.map(i => `${i.quantity} ${i.unit} ${i.requestedName}`).join(', ')}. మొత్తం బిల్లు ₹${total}. బుట్టలో వేయమంటారా?`;
    }
    return `${list} have been understood. The total is ₹${total}. Would you like to add to cart?`;
  }
}
