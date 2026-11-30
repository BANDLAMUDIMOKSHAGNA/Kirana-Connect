'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useCart } from '../hooks/useCart';
import { useLanguage } from './LanguageContext';
import { SHOPS, PRODUCTS_BY_SHOP } from '../services/mockData';
import { Product } from '../types/product';
import { interpretVoiceCommand, VoiceContext } from '../services/voiceNavigation';
import { voiceAgentService } from '../services/voiceAgentService';
import { ClientVoiceContext, VoiceAgentResponse } from '../types/voiceAgent';

export type AssistantMode = 'idle' | 'listening' | 'processing' | 'executing' | 'speaking' | 'success' | 'error';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  actionTag?: string;
  timestamp: string;
}

export interface SpeechBalloonData {
  id: string;
  type: 'listening' | 'speech' | 'processing' | 'success' | 'response' | 'error';
  title?: string;
  text: string;
  icon?: 'waveform' | 'soundwave' | 'spinner' | 'check' | 'sparkle' | 'alert';
  isFading?: boolean;
  options?: string[];
  onOptionClick?: (option: string) => void;
}

interface VoiceAssistantContextType {
  isOpen: boolean;
  isMinimized: boolean;
  mode: AssistantMode;
  statusMessage: string;
  recognizedText: string;
  currentAction: string | null;
  isMuted: boolean;
  selectedShopId: string;
  conversationHistory: ChatMessage[];
  audioLevel: number;
  balloon: SpeechBalloonData | null;
  openAssistant: () => void;
  closeAssistant: () => void;
  toggleAssistant: () => void;
  minimizeAssistant: () => void;
  expandAssistant: () => void;
  setSelectedShopId: (shopId: string) => void;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  toggleMute: () => void;
  stopSpeaking: () => void;
  executeCommand: (command: string) => Promise<void>;
  clearHistory: () => void;
  showBalloon: (data: Omit<SpeechBalloonData, 'id' | 'isFading'>, autoFadeMs?: number) => void;
  dismissBalloon: () => void;
  micLanguage: 'EN' | 'TE' | 'HI';
  setMicLanguage: (lang: 'EN' | 'TE' | 'HI') => void;
  cycleMicLanguage: () => void;
}

const VoiceAssistantContext = createContext<VoiceAssistantContextType | null>(null);

const getProductImageFallback = (name: string): string => {
  const n = (name || '').toLowerCase();
  if (n.includes('rice') || n.includes('బియ్యం') || n.includes('चावल') || n.includes('basmati') || n.includes('masoori')) {
    return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('oil') || n.includes('నూనె') || n.includes('तेल') || n.includes('sunflower') || n.includes('groundnut') || n.includes('dhara') || n.includes('fortune') || n.includes('freedom') || n.includes('cooking')) {
    return 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('ghee') || n.includes('నెయ్యి') || n.includes('घी') || n.includes('butter')) {
    return 'https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('milk') || n.includes('పాలు') || n.includes('दूध') || n.includes('curd') || n.includes('dairy') || n.includes('paneer') || n.includes('cheese')) {
    return 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('atta') || n.includes('flour') || n.includes('పిండి') || n.includes('आटा') || n.includes('wheat') || n.includes('maida') || n.includes('besan') || n.includes('sooji') || n.includes('aashirvaad')) {
    return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('dal') || n.includes('pulse') || n.includes('పప్పు') || n.includes('दाल') || n.includes('toor') || n.includes('moong') || n.includes('urad') || n.includes('chana') || n.includes('masoor')) {
    return 'https://images.unsplash.com/photo-1585994192701-f1a505c817ea?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('sugar') || n.includes('salt') || n.includes('పంచదార') || n.includes('ఉప్పు') || n.includes('चीनी') || n.includes('नमक') || n.includes('tata salt') || n.includes('spice') || n.includes('masala')) {
    return 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('biscuit') || n.includes('cookie') || n.includes('బిస్కెట్') || n.includes('बिस्कुट') || n.includes('snack') || n.includes('namkeen') || n.includes('parle') || n.includes('marie')) {
    return 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('tea') || n.includes('coffee') || n.includes('టీ') || n.includes('కాఫీ') || n.includes('चाय') || n.includes('कॉफ़ी') || n.includes('beverage') || n.includes('taj mahal') || n.includes('red label')) {
    return 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('bread') || n.includes('బ్రెడ్') || n.includes('ब्रेड') || n.includes('bun') || n.includes('bakery')) {
    return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('vegetable') || n.includes('onion') || n.includes('potato') || n.includes('tomato') || n.includes('కూరగాయలు') || n.includes('सब्जी')) {
    return 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format&fit=crop&q=80';
  }
  return 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80';
};

export const VoiceAssistantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { addToCart, updateQuantity, removeItem, clearCart, cart, total, itemCount } = useCart();
  const { language, setLanguage } = useLanguage();
  const [awaitingConfirmationFor, setAwaitingConfirmationFor] = useState<string | null>(null);
  const [pendingClarificationItem, setPendingClarificationItem] = useState<string | null>(null);
  const [pendingClarificationFor, setPendingClarificationFor] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [mode, setMode] = useState<AssistantMode>('idle');
  const [statusMessage, setStatusMessage] = useState<string>("I'm listening. What would you like to do?");
  const [recognizedText, setRecognizedText] = useState<string>('');
  const [currentAction, setCurrentAction] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [selectedShopId, setSelectedShopId] = useState<string>('shop-01');
  const [audioLevel, setAudioLevel] = useState<number>(0.2);

  // Floating Speech Balloon State (Panels 2, 3, 4, 5, 6)
  const [balloon, setBalloon] = useState<SpeechBalloonData | null>(null);
  const balloonFadeTimerRef = useRef<any>(null);
  const balloonRemoveTimerRef = useRef<any>(null);

  const [conversationHistory, setConversationHistory] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: 'Namaste! I am your Kirana Connect AI companion. You can navigate, scroll, browse shops, check cart, or add groceries using voice in Telugu, Hindi & English.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // Speech Recognition & Execution Refs
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<any>(null);
  const isExecutingRef = useRef<boolean>(false);
  const recognizedTextRef = useRef<string>('');
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Auto-bind shop from route (/shops/shop-02)
  useEffect(() => {
    if (pathname && pathname.startsWith('/shops/')) {
      const match = pathname.replace('/shops/', '').split('/')[0];
      if (match && SHOPS.some(s => s.id === match)) {
        setSelectedShopId(match);
      }
    }
  }, [pathname]);

  // Audio level animation for waveform
  useEffect(() => {
    if (mode === 'listening' || mode === 'speaking') {
      const interval = setInterval(() => {
        setAudioLevel(0.35 + Math.random() * 0.6);
      }, 85);
      return () => clearInterval(interval);
    } else {
      setAudioLevel(0.1);
    }
  }, [mode]);

  // Balloon Display Manager with Auto-Flyaway Animation
  const showBalloon = useCallback((data: Omit<SpeechBalloonData, 'id' | 'isFading'>, autoFadeMs?: number) => {
    if (balloonFadeTimerRef.current) clearTimeout(balloonFadeTimerRef.current);
    if (balloonRemoveTimerRef.current) clearTimeout(balloonRemoveTimerRef.current);

    const newBalloon: SpeechBalloonData = {
      id: `balloon-${Date.now()}`,
      ...data,
      isFading: false
    };
    setBalloon(newBalloon);

    if (autoFadeMs) {
      balloonFadeTimerRef.current = setTimeout(() => {
        setBalloon(prev => prev ? { ...prev, isFading: true } : null);
        balloonRemoveTimerRef.current = setTimeout(() => {
          setBalloon(null);
          setMode(current => (current === 'success' || current === 'speaking' ? 'idle' : current));
        }, 1100); // 1.1s matches .animate-balloon-flyaway
      }, autoFadeMs);
    }
  }, []);

  const dismissBalloon = useCallback(() => {
    if (balloonFadeTimerRef.current) clearTimeout(balloonFadeTimerRef.current);
    if (balloonRemoveTimerRef.current) clearTimeout(balloonRemoveTimerRef.current);

    setBalloon(prev => prev ? { ...prev, isFading: true } : null);
    balloonRemoveTimerRef.current = setTimeout(() => {
      setBalloon(null);
      setMode(current => (current === 'success' || current === 'speaking' ? 'idle' : current));
    }, 1000);
  }, []);

  // Microphone Listening Dialect State & Switcher
  const [micLanguage, setMicLanguageState] = useState<'EN' | 'TE' | 'HI'>(language || 'EN');

  useEffect(() => {
    if (language) {
      setMicLanguageState(language);
    }
  }, [language]);

  const setMicLanguage = useCallback((newLang: 'EN' | 'TE' | 'HI') => {
    setMicLanguageState(newLang);
    setLanguage(newLang);
    const label = newLang === 'TE' ? 'తెలుగు (Telugu)' : newLang === 'HI' ? 'हिन्दी (Hindi)' : 'English (India)';
    showBalloon({
      type: 'success',
      text: `Mic dialect set to ${label} 🎙️`,
      icon: 'sparkle'
    }, 2500);
  }, [setLanguage, showBalloon]);

  const cycleMicLanguage = useCallback(() => {
    const nextLang = micLanguage === 'EN' ? 'TE' : micLanguage === 'TE' ? 'HI' : 'EN';
    setMicLanguage(nextLang);
  }, [micLanguage, setMicLanguage]);

  // Speak response using SpeechSynthesis (TTS)
  const speakText = useCallback((text: string, onEndCallback?: () => void) => {
    if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEndCallback) onEndCallback();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      if (language === 'TE') {
        utterance.lang = 'te-IN';
      } else if (language === 'HI') {
        utterance.lang = 'hi-IN';
      } else {
        utterance.lang = 'en-IN';
      }

      utterance.rate = 1.0;
      utterance.pitch = 1.05;

      utterance.onstart = () => {
        setMode('speaking');
      };

      utterance.onend = () => {
        if (onEndCallback) onEndCallback();
      };

      utterance.onerror = () => {
        if (onEndCallback) onEndCallback();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      if (onEndCallback) onEndCallback();
    }
  }, [isMuted, language]);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    dismissBalloon();
    setMode('idle');
  };

  // Add a message to chat history
  const addMessage = (sender: 'user' | 'assistant' | 'system', text: string, actionTag?: string) => {
    setConversationHistory(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        sender,
        text,
        actionTag,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // -------------------------------------------------------------
  // CENTRALIZED INTELLIGENT VOICE NAVIGATION CONTROLLER
  // Interprets Intent, Resolves Context, and Dispatches Frontend Actions
  // -------------------------------------------------------------
  const executeCommand = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isExecutingRef.current) return;
    isExecutingRef.current = true;

    // 1. Add user command to conversation history
    addMessage('user', text);
    setMode('processing');
    setStatusMessage('Understanding request...');
    setCurrentAction(null);

    // 2. Display the User Speech Balloon (with equalizer waves and 彡 accent marks)
    showBalloon({
      type: 'speech',
      text: text,
      icon: 'soundwave'
    });

    // 3. Query Backend Multilingual Voice Agent Intelligence
    let backendResponse: VoiceAgentResponse | null = null;
    try {
      const clientCtx: ClientVoiceContext = {
        pathname: pathname || '/',
        selected_shop_id: selectedShopId,
        cart_total: total,
        item_count: itemCount,
        awaiting_confirmation_for: awaitingConfirmationFor,
        pending_clarification_item: pendingClarificationItem || undefined,
        pending_clarification_for: pendingClarificationFor || undefined,
        last_query: text
      };
      backendResponse = await voiceAgentService.understand(text, clientCtx);
    } catch (err) {
      console.warn('Backend voice agent endpoint failed or offline, falling back to local resolver', err);
    }

    if (backendResponse) {
      // Set side processing pill message
      setCurrentAction(backendResponse.ui_message);

      // Handle confirmation requests (Order placement / Clear cart require confirmation)
      if (backendResponse.requires_confirmation) {
        setAwaitingConfirmationFor(backendResponse.intent);
        setMode('speaking');
        showBalloon({
          type: 'response',
          text: backendResponse.confirmation_prompt || backendResponse.speech_response,
          icon: 'alert'
        });
        addMessage('assistant', backendResponse.speech_response, backendResponse.intent);
        speakText(backendResponse.speech_response, () => {
          setTimeout(() => dismissBalloon(), 3500);
        });
        isExecutingRef.current = false;
        setRecognizedText('');
        recognizedTextRef.current = '';
        return;
      }

      // Handle clarification requests (e.g. Which dal? Which packaging size?)
      if (backendResponse.needs_clarification) {
        setMode('speaking');
        const qText = backendResponse.clarification_question || backendResponse.speech_response;
        const targetItem = backendResponse.entities?.pending_clarification_item || backendResponse.entities?.product_id || null;
        setPendingClarificationItem(targetItem);
        setPendingClarificationFor('ADD_TO_CART');

        showBalloon({
          type: 'response',
          text: qText,
          icon: 'sparkle',
          options: backendResponse.clarification_options || [],
          onOptionClick: (opt: string) => {
            executeCommand(opt);
          }
        });
        addMessage('assistant', qText, 'CLARIFICATION_NEEDED');
        speakText(qText, () => {
          setTimeout(() => dismissBalloon(), 5000);
        });
        isExecutingRef.current = false;
        setRecognizedText('');
        recognizedTextRef.current = '';
        return;
      }

      // Reset stateful confirmation & clarification if answered
      if (awaitingConfirmationFor) {
        setAwaitingConfirmationFor(null);
      }
      if (pendingClarificationItem) {
        setPendingClarificationItem(null);
        setPendingClarificationFor(null);
      }

      // Helper to execute a single validated voice action
      const executeSingleAction = (act: any, defaultEntities?: Record<string, any>) => {
        if (!act) return;
        const params = act.params || {};
        switch (act.type) {
          case 'NAVIGATE':
            if (act.target_url) {
              if (params.shop_id) {
                setSelectedShopId(params.shop_id);
              }
              router.push(act.target_url);
            }
            break;

          case 'NAVIGATE_BACK':
            router.back();
            break;

          case 'NAVIGATE_FORWARD':
            if (typeof window !== 'undefined') {
              window.history.forward();
            }
            break;

          case 'SCROLL':
            if (typeof window !== 'undefined') {
              if (params.direction === 'top') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else if (params.direction === 'bottom') {
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
              } else if (params.direction === 'down') {
                window.scrollBy({ top: params.amount || 400, behavior: 'smooth' });
              } else if (params.direction === 'up') {
                window.scrollBy({ top: params.amount || -400, behavior: 'smooth' });
              }
            }
            break;

          case 'SEARCH':
            if (params.query) {
              router.push(`/products?search=${encodeURIComponent(params.query)}`);
            } else if (params.category) {
              router.push(`/products?category=${encodeURIComponent(params.category)}`);
            } else if (params.brand) {
              router.push(`/products?brand=${encodeURIComponent(params.brand)}`);
            } else if (params.max_price) {
              router.push(`/products?maxPrice=${encodeURIComponent(params.max_price)}`);
            }
            break;

          case 'ADD_TO_CART': {
            const pName = params.name || params.product_name || defaultEntities?.product_name || 'Grocery Item';
            const pQty = Number(params.quantity !== undefined ? params.quantity : (defaultEntities?.quantity || 1));
            const pPrice = Number(params.price !== undefined ? params.price : (defaultEntities?.price || 50));
            const pUnit = params.unit || defaultEntities?.unit || 'unit';
            const pId = params.product_id || defaultEntities?.product_id || `prod_${Date.now()}_${Math.floor(Math.random()*1000)}`;

            const shopProds = (PRODUCTS_BY_SHOP as Record<string, Product[]>)[selectedShopId] || (PRODUCTS_BY_SHOP as Record<string, Product[]>)['shop-01'] || [];
            const matchedShopProd = shopProds.find(
              (p: Product) => p.id === pId || p.name.toLowerCase().includes(pName.toLowerCase()) || pName.toLowerCase().includes(p.name.toLowerCase())
            );
            const resolvedImage = params.image || params.image_url || defaultEntities?.image || defaultEntities?.image_url || matchedShopProd?.image || getProductImageFallback(pName);

            const prodToAdd: Product = {
              id: pId,
              name: pName,
              nameTe: params.name_te || defaultEntities?.product_name_te || pName,
              nameHi: params.name_hi || defaultEntities?.product_name_hi || pName,
              description: `Authentic staple from verified store inventory (${pQty} ${pUnit})`,
              price: pPrice,
              mrp: Math.round(pPrice * 1.15),
              unit: pUnit,
              stock: 50,
              inStock: true,
              image: resolvedImage,
              category: params.category || 'Grocery',
              tags: ['grocery', 'staple'],
              shopId: selectedShopId
            };
            addToCart(prodToAdd, selectedShopId, pQty);
            break;
          }

          case 'REMOVE_FROM_CART': {
            const prodName = params.product_name || params.name || defaultEntities?.product_name || 'item';
            removeItem(prodName);
            break;
          }

          case 'UPDATE_QUANTITY': {
            const targetName = params.product_name || defaultEntities?.product_name || (cart.items.length > 0 ? cart.items[0].id : '');
            const delta = params.delta !== undefined ? params.delta : (defaultEntities?.delta || 1);
            const targetQty = params.target_quantity !== undefined ? params.target_quantity : defaultEntities?.target_quantity;
            if (targetQty !== undefined) {
              updateQuantity(targetName, Number(targetQty), true);
            } else {
              updateQuantity(targetName, Number(delta), false);
            }
            break;
          }

          case 'CLEAR_CART':
            clearCart();
            break;

          case 'CONFIRM_ORDER':
            clearCart();
            router.push('/orders/KC-1001');
            break;

          case 'SWITCH_LANGUAGE':
            if (params.language) {
              setLanguage(params.language);
            }
            break;

          default:
            break;
        }
      };

      // Execute Action through Predefined, Validated Handlers
      if (backendResponse.compound_actions && backendResponse.compound_actions.length > 0) {
        for (const compAct of backendResponse.compound_actions) {
          executeSingleAction(compAct, backendResponse.entities);
        }
      } else if (backendResponse.action.type === 'COMPOUND' && backendResponse.action.sub_actions?.length) {
        for (const subAct of backendResponse.action.sub_actions) {
          executeSingleAction(subAct, backendResponse.entities);
        }
      } else {
        executeSingleAction(backendResponse.action, backendResponse.entities);
      }

      // Finalize with Success Mode, Balloon, Spoken TTS
      setMode('success');
      setCurrentAction(backendResponse.ui_message);
      addMessage('assistant', backendResponse.speech_response, backendResponse.intent);

      showBalloon({
        type: 'success',
        text: backendResponse.ui_message,
        icon: 'check'
      });

      speakText(backendResponse.speech_response, () => {
        setTimeout(() => {
          dismissBalloon();
        }, 1600);
      });

      isExecutingRef.current = false;
      setRecognizedText('');
      recognizedTextRef.current = '';
      return;
    }

    // 4. Fallback to Local Rule-Based Engine if backend is unreachable
    const voiceContext: VoiceContext = {
      pathname: pathname || '/',
      selectedShopId,
      cartItems: cart.items,
      cartTotal: total,
      itemCount,
      shopProducts: PRODUCTS_BY_SHOP[selectedShopId] || PRODUCTS_BY_SHOP['shop-01'] || [],
      language
    };
    const intent = interpretVoiceCommand(text, voiceContext);
    setCurrentAction(intent.balloonProcessingText.replace(/[✨✅]/g, '').trim());
    await new Promise(r => setTimeout(r, 600));

    switch (intent.action) {
      case 'NAV_HOME':
        router.push('/');
        break;

      case 'NAV_SHOPS':
        router.push('/shops');
        break;

      case 'NAV_SHOP_BY_INDEX':
      case 'NAV_SHOP_BY_NAME':
        if (intent.shopId) {
          setSelectedShopId(intent.shopId);
          router.push(`/shops/${intent.shopId}`);
        }
        break;

      case 'NAV_BACK':
        router.back();
        break;

      case 'NAV_FORWARD':
        if (typeof window !== 'undefined') {
          window.history.forward();
        }
        break;

      case 'NAV_CART':
        router.push('/cart');
        break;

      case 'NAV_CHECKOUT':
        router.push('/checkout');
        break;

      case 'NAV_ORDERS':
        router.push('/orders/KC-1001');
        break;

      case 'NAV_PROFILE':
        router.push('/profile');
        break;

      case 'NAV_LOGIN':
        router.push('/shopkeeper/login');
        break;

      case 'SCROLL_TOP':
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        break;

      case 'SCROLL_BOTTOM':
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }
        break;

      case 'SCROLL_DOWN':
        if (typeof window !== 'undefined') {
          const px = intent.scrollAmount === 'small' ? 250 : intent.scrollAmount === 'more' ? 800 : 500;
          window.scrollBy({ top: px, behavior: 'smooth' });
        }
        break;

      case 'SCROLL_UP':
        if (typeof window !== 'undefined') {
          const px = intent.scrollAmount === 'small' ? -250 : intent.scrollAmount === 'more' ? -800 : -500;
          window.scrollBy({ top: px, behavior: 'smooth' });
        }
        break;

      case 'OPEN_SHOP_AND_SEARCH':
        if (intent.shopId) {
          setSelectedShopId(intent.shopId);
          router.push(`/shops/${intent.shopId}`);
        }
        break;

      case 'SHOW_SHOP_PRODUCTS':
        if (pathname.startsWith('/shops/')) {
          if (typeof window !== 'undefined') {
            window.scrollBy({ top: 400, behavior: 'smooth' });
          }
        } else {
          router.push(`/shops/${selectedShopId}`);
        }
        break;

      case 'OPEN_PRODUCT_BY_INDEX':
        const targetProd = (PRODUCTS_BY_SHOP[selectedShopId] || PRODUCTS_BY_SHOP['shop-01'])[intent.index || 0];
        if (targetProd) {
          addToCart(targetProd, selectedShopId, 1);
        }
        break;

      case 'SEARCH_PRODUCT':
        if (intent.query) {
          router.push(`/products?search=${encodeURIComponent(intent.query)}`);
        }
        break;

      case 'CART_ADD':
        if (intent.items && intent.items.length > 0) {
          intent.items.forEach(item => {
            addToCart(item.product, selectedShopId, item.quantity);
          });
        }
        break;

      case 'CART_REMOVE':
        if (intent.query) {
          removeItem(intent.query);
        }
        break;

      case 'CART_INCREASE':
        if (intent.query) {
          updateQuantity(intent.query, 1);
        }
        break;

      case 'CART_DECREASE':
        if (intent.query) {
          updateQuantity(intent.query, -1);
        }
        break;

      case 'CART_CLEAR':
        clearCart();
        break;

      case 'CART_TOTAL':
      case 'GREETING':
      default:
        break;
    }

    // 6. Finalize: Set Success Mode, Show Success Balloon, Speak Spoken Response
    setMode('success');
    setCurrentAction(intent.balloonSuccessText);
    addMessage('assistant', intent.speechReply, intent.actionTag);

    // Display Success Balloon (Panel 5 from storyboard)
    showBalloon({
      type: 'success',
      text: intent.balloonSuccessText,
      icon: 'check'
    });

    // Speak Spoken Response (TTS)
    speakText(intent.speechReply, () => {
      // Auto-disappear animation (Panel 6 from storyboard)
      setTimeout(() => {
        dismissBalloon();
      }, 1600);
    });

    isExecutingRef.current = false;
    setRecognizedText('');
    recognizedTextRef.current = '';
  };

  const cleanupAudioStream = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(t => t.stop());
      audioStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close(); } catch {}
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  };

  // -------------------------------------------------------------
  // SPEECH RECOGNITION (WEB SPEECH API + RESILIENT AUDIO FALLBACK)
  // Activated on first bot click!
  // -------------------------------------------------------------
  const startListening = async () => {
    stopSpeaking();

    if (typeof window === 'undefined') return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showBalloon({
        type: 'error',
        title: 'Voice Not Supported',
        text: 'Voice recognition is not supported in this browser. Please use Chrome/Edge or the text keyboard box.',
        icon: 'alert'
      }, 5000);
      setMode('idle');
      return;
    }

    // Set immediate listening UI state so user knows the bot is actively preparing
    const langLabel = micLanguage === 'TE' ? 'Telugu (తెలుగు)' : micLanguage === 'HI' ? 'Hindi (हिन्दी)' : 'English';
    const samplePrompt = micLanguage === 'TE' 
      ? 'చెప్పండి: "రైస్ కార్ట్‌లో వేయి", "షాప్స్ చూపించు", "బిల్లు ఎంత"...'
      : micLanguage === 'HI'
      ? 'बोलें: "चावल कार्ट में डालो", "दुकानें दिखाओ", "बिल कितना हुआ"...'
      : 'Say: "Add rice to cart", "Show nearby shops", "Cart total"...';

    setMode('listening');
    setStatusMessage(`Listening in ${langLabel}...`);
    setRecognizedText('');
    recognizedTextRef.current = '';

    showBalloon({
      type: 'listening',
      title: `🎙️ Listening (${langLabel})...`,
      text: samplePrompt,
      icon: 'waveform'
    });

    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }

      const rec = new SpeechRecognition();
      recognitionRef.current = rec;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      if (micLanguage === 'TE') {
        rec.lang = 'te-IN';
      } else if (micLanguage === 'HI') {
        rec.lang = 'hi-IN';
      } else {
        rec.lang = 'en-IN';
      }

      rec.onstart = () => {
        setMode('listening');
        setStatusMessage(`Listening in ${langLabel}...`);
      };

      rec.onresult = (event: any) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          const chunk = (event.results[i][0].transcript || '').trim();
          if (chunk) {
            fullTranscript = fullTranscript ? `${fullTranscript} ${chunk}` : chunk;
          }
        }
        const clean = fullTranscript.trim();
        setRecognizedText(clean);
        recognizedTextRef.current = clean;

        // Display Real-time Speech Balloon (Panel 3 from Reference Image)
        if (clean.length > 0) {
          showBalloon({
            type: 'speech',
            text: clean,
            icon: 'soundwave'
          });
        }

        // Reset silence timer for automatic submission (1800ms natural conversational pause)
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          if (clean.length > 0) {
            try {
              rec.stop();
            } catch {}
          }
        }, 1800);
      };

      rec.onerror = (e: any) => {
        console.warn('Speech recognition error:', e.error);
        if (e.error === 'not-allowed' || e.error === 'permission-denied') {
          showBalloon({
            type: 'error',
            title: 'Microphone Permission Needed',
            text: 'Microphone access is blocked. Click the lock/mic icon in your browser address bar to allow.',
            icon: 'alert'
          }, 6000);
          setMode('idle');
          cleanupAudioStream();
        } else if (e.error === 'no-speech') {
          console.log('No speech detected in interval, awaiting speech...');
        } else if (e.error === 'network') {
          showBalloon({
            type: 'error',
            title: 'Speech Network Offline',
            text: 'Browser speech service was unreachable. Please tap to retry or use text input.',
            icon: 'alert'
          }, 4500);
          setMode('idle');
          cleanupAudioStream();
        } else if (e.error !== 'aborted') {
          showBalloon({
            type: 'error',
            text: `Listening interrupted (${e.error}). Tap bot to try again.`,
            icon: 'alert'
          }, 3500);
          setMode('idle');
          cleanupAudioStream();
        }
      };

      rec.onend = () => {
        cleanupAudioStream();
        const textToRun = recognizedTextRef.current.trim();
        if (textToRun.length > 0) {
          executeCommand(textToRun);
        } else {
          setMode('idle');
          showBalloon({
            type: 'listening',
            title: 'No Speech Detected',
            text: 'I didn\'t catch that. Tap the bot again to speak, or click the keyboard icon to type.',
            icon: 'alert'
          }, 4000);
        }
      };

      rec.start();
    } catch (err) {
      console.error('Failed to start recognition:', err);
      setMode('idle');
      cleanupAudioStream();
    }

    // Secondary non-blocking audio analysis for visual waveforms
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && !audioStreamRef.current) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
          audioStreamRef.current = stream;
          try {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioContextClass) {
              const actx = new AudioContextClass();
              audioCtxRef.current = actx;
              const source = actx.createMediaStreamSource(stream);
              const analyser = actx.createAnalyser();
              analyser.fftSize = 64;
              source.connect(analyser);
              analyserRef.current = analyser;

              const dataArray = new Uint8Array(analyser.frequencyBinCount);
              const checkVolume = () => {
                if (analyserRef.current && recognitionRef.current) {
                  analyserRef.current.getByteFrequencyData(dataArray);
                  let sum = 0;
                  for (let i = 0; i < dataArray.length; i++) {
                    sum += dataArray[i];
                  }
                  const avg = sum / dataArray.length;
                  const level = Math.min(1.0, Math.max(0.15, avg / 75));
                  setAudioLevel(level);
                  animFrameRef.current = requestAnimationFrame(checkVolume);
                }
              };
              animFrameRef.current = requestAnimationFrame(checkVolume);
            }
          } catch {
            // Audio context visualizer fallback
          }
        }).catch(err => {
          console.warn('Optional audio level analyser not available:', err);
        });
      }
    } catch {
      // ignore
    }
  };

  const stopListening = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    cleanupAudioStream();
    const textToRun = recognizedTextRef.current.trim() || recognizedText.trim();
    if (textToRun) {
      executeCommand(textToRun);
    } else {
      setMode('idle');
      dismissBalloon();
    }
  };

  const toggleListening = () => {
    if (mode === 'listening') {
      stopListening();
    } else if (mode === 'speaking') {
      stopSpeaking();
    } else {
      startListening();
    }
  };

  const openAssistant = () => {
    setIsOpen(true);
    setIsMinimized(false);
    startListening();
  };

  const closeAssistant = () => {
    stopListening();
    stopSpeaking();
    dismissBalloon();
    setIsMinimized(false);
  };

  const toggleAssistant = () => {
    toggleListening();
  };

  const minimizeAssistant = () => {
    stopListening();
    setIsMinimized(true);
  };

  const expandAssistant = () => {
    setIsMinimized(false);
  };

  const toggleMute = () => {
    if (!isMuted) {
      stopSpeaking();
    }
    setIsMuted(!isMuted);
  };

  const clearHistory = () => {
    setConversationHistory([]);
  };

  return (
    <VoiceAssistantContext.Provider
      value={{
        isOpen,
        isMinimized,
        mode,
        statusMessage,
        recognizedText,
        currentAction,
        isMuted,
        selectedShopId,
        conversationHistory,
        audioLevel,
        balloon,
        openAssistant,
        closeAssistant,
        toggleAssistant,
        minimizeAssistant,
        expandAssistant,
        setSelectedShopId,
        startListening,
        stopListening,
        toggleListening,
        toggleMute,
        stopSpeaking,
        executeCommand,
        clearHistory,
        showBalloon,
        dismissBalloon,
        micLanguage,
        setMicLanguage,
        cycleMicLanguage
      }}
    >
      {children}
    </VoiceAssistantContext.Provider>
  );
};

export const useVoiceAssistant = () => {
  const context = useContext(VoiceAssistantContext);
  if (!context) {
    throw new Error('useVoiceAssistant must be used within a VoiceAssistantProvider');
  }
  return context;
};
