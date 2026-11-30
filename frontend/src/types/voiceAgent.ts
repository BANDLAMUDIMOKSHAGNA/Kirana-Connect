/**
 * Type definitions for Kirana Connect Multilingual Voice Agent Intelligence System.
 * Matches backend Pydantic schemas in app/services/voice_agent/schemas.py.
 */

export interface ClientVoiceContext {
  pathname?: string;
  selected_shop_id?: string;
  active_product_id?: string;
  cart_total?: number;
  item_count?: number;
  awaiting_confirmation_for?: string | null;
  pending_clarification_item?: string | null;
  pending_clarification_for?: string | null;
  pending_action?: string | null;
  customer_id?: string | null;
  last_query?: string | null;
}

export interface VoiceActionPayload {
  type: string; // NAVIGATE | SCROLL | SEARCH | ADD_TO_CART | REMOVE_FROM_CART | UPDATE_QUANTITY | CLEAR_CART | CONFIRM_ORDER | SWITCH_LANGUAGE | COMPOUND | NONE
  target_url?: string;
  params?: Record<string, any>;
  sub_actions?: VoiceActionPayload[] | Record<string, any>[];
}

export interface VoiceAgentResponse {
  intent: string;
  confidence: number;
  detected_language: string;
  language_name: string;
  entities: Record<string, any>;
  action: VoiceActionPayload;
  compound_actions?: VoiceActionPayload[];
  speech_response: string;
  ui_message: string;
  requires_confirmation: boolean;
  confirmation_prompt?: string | null;
  needs_clarification: boolean;
  clarification_question?: string | null;
  clarification_options: string[];
  resolved_products: Array<{
    id: string;
    name: string;
    variant_name?: string;
    price: number;
    stock: number;
  }>;
}

export interface VoiceAgentRequest {
  text: string;
  context?: ClientVoiceContext;
  audio_format?: string;
}

export interface AdminAliasItem {
  id: string;
  master_product_id: string;
  product_name: string;
  alias: string;
  language: string;
  category: string;
  created_at: string;
}

export interface AdminAddAliasRequest {
  master_product_id: string;
  alias: string;
  language: string;
}

export interface BenchmarkFailedSample {
  text: string;
  expected_intent: string;
  actual_intent: string;
  category: string;
  detected_language: string;
}

export interface BenchmarkResult {
  total_tests: number;
  passed_tests: number;
  accuracy: number;
  intent_accuracy: number;
  language_accuracy: number;
  category_breakdown: Record<string, { total: number; passed: number; accuracy: number }>;
  failed_samples: BenchmarkFailedSample[];
}

export interface CommandRegistryItem {
  intent: string;
  category: string;
  description: string;
  required_entities: string[];
  confidence_threshold: number;
  sample_utterances: {
    en: string;
    te: string;
    hi: string;
    te_en: string;
    hi_en: string;
  };
}
