import { Product } from './product';

export type VoiceProvider = 'wispr-desktop' | 'browser-native' | 'wispr-api';

export interface StructuredAiItem {
  product_name: string;
  quantity: number;
  unit: string;
}

export interface GeminiVoiceResponse {
  action: 'add_to_cart' | 'ask_clarification' | 'unknown';
  items: StructuredAiItem[];
  clarification_question?: string;
}

export interface MatchedCatalogItem {
  requestedName: string;
  quantity: number;
  unit: string;
  product: Product;
  subtotal: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  matchedItems?: MatchedCatalogItem[];
  totalAmount?: number;
  canAddToCart?: boolean;
}

export interface VoiceSessionState {
  isListening: boolean;
  language: 'te' | 'hi' | 'en';
  status: 'idle' | 'listening' | 'processing' | 'understood' | 'error';
  provider: VoiceProvider;
  transcript: string;
  editableText: string;
  audioLevel: number;
  errorMessage?: string;
  matchedItems: MatchedCatalogItem[];
  totalAmount: number;
  spokenConfirmation: string;
}

export interface SpeechProviderInfo {
  id: string;
  name: string;
  type: 'cloud-api' | 'desktop-native' | 'browser-native';
  is_available: boolean;
  description: string;
  requires_key: boolean;
  supported_languages: string[];
}
