"""
Pydantic schemas for the Multilingual AI Voice Agent Intelligence System.
"""
from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field

class ClientVoiceContext(BaseModel):
    pathname: str = "/"
    selected_shop_id: Optional[str] = "shop_1"
    cart_items: List[Dict[str, Any]] = []
    cart_total: float = 0.0
    item_count: int = 0
    active_product_id: Optional[str] = None
    last_search_query: Optional[str] = None
    awaiting_confirmation_for: Optional[str] = None  # e.g., "CLEAR_CART", "PLACE_ORDER"
    pending_clarification_for: Optional[str] = None  # e.g., "ADD_TO_CART"
    pending_clarification_item: Optional[str] = None
    last_discussed_product: Optional[Dict[str, Any]] = None
    language: str = "EN"

class VoiceAgentRequest(BaseModel):
    text: str
    language: Optional[str] = "auto"
    context: Optional[ClientVoiceContext] = None

class VoiceActionPayload(BaseModel):
    type: str  # NAVIGATE, SCROLL, SEARCH, ADD_TO_CART, REMOVE_FROM_CART, UPDATE_QUANTITY, CLEAR_CART, CONFIRM_ORDER, SWITCH_LANGUAGE, COMPOUND, NONE
    target_url: Optional[str] = None
    params: Dict[str, Any] = {}
    sub_actions: List[Dict[str, Any]] = []

class VoiceAgentResponse(BaseModel):
    intent: str
    confidence: float
    detected_language: str  # en, te, hi, te-en, hi-en
    language_name: str
    entities: Dict[str, Any] = {}
    requires_confirmation: bool = False
    confirmation_prompt: Optional[str] = None
    needs_clarification: bool = False
    clarification_question: Optional[str] = None
    clarification_options: List[str] = []
    action: VoiceActionPayload
    compound_actions: List[VoiceActionPayload] = []
    speech_response: str
    ui_message: str
    resolved_products: List[Dict[str, Any]] = []

class AdminAliasItem(BaseModel):
    id: str
    master_product_id: str
    product_name: str
    alias: str
    language: str  # te, hi, en, te-translit, hi-translit
    category: str
    created_at: str

class AdminAddAliasRequest(BaseModel):
    master_product_id: str
    alias: str
    language: str

class BenchmarkResult(BaseModel):
    total_tests: int
    passed_tests: int
    failed_tests: int
    accuracy: float
    intent_accuracy: float
    entity_accuracy: float
    language_detection_accuracy: float
    duration_ms: float
    category_breakdown: Dict[str, Dict[str, Any]]
    failed_samples: List[Dict[str, Any]] = []
