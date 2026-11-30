from pydantic import BaseModel, Field
from typing import List, Optional, Literal

class VoiceExtractedItem(BaseModel):
    product_name: str = Field(..., example="Rice")
    quantity: float = Field(..., example=2.0)
    unit: str = Field("kg", example="kg")

class GeminiVoiceNLU(BaseModel):
    action: Literal["add_to_cart", "remove_from_cart", "search", "checkout", "unknown"] = "add_to_cart"
    items: List[VoiceExtractedItem] = Field(default_factory=list)

class MatchedCatalogItem(BaseModel):
    product_id: str
    product_name: str
    price: float
    unit: str
    requested_quantity: float
    item_total: float
    in_stock: bool
    stock_available: int
    confidence: float # 0.0 to 1.0

class AmbiguousMatch(BaseModel):
    query_name: str
    options: List[dict] # list of potential product matches for user clarification
    message: str

class VoiceProcessRequest(BaseModel):
    text: str = Field(..., min_length=1, example="నాకు రెండు కిలోల బియ్యం మరియు ఒక లీటర్ నూనె కావాలి")
    language: Literal["te-IN", "hi-IN", "en-IN"] = "te-IN"
    shop_id: str = Field(..., example="shop_1")
    audio_base64: Optional[str] = None # Optional captured base64 audio if direct speech service is used

class VoiceProcessResponse(BaseModel):
    recognized_text: str
    language: str
    action: str
    raw_ai_items: List[VoiceExtractedItem]
    matched_items: List[MatchedCatalogItem]
    ambiguous_items: List[AmbiguousMatch] = Field(default_factory=list)
    unmatched_items: List[str] = Field(default_factory=list)
    calculated_total: float
    assistant_response: str
    can_add_to_cart: bool

class WisprTranscribeRequest(BaseModel):
    audio_base64: str = Field(..., description="Base64 encoded audio (WAV 16kHz preferred)")
    language: Optional[str] = Field("auto", example="en", description="Optional language code or auto")
    shop_id: Optional[str] = Field("shop_1", description="Shop ID for grocery terminology context")

class WisprTranscribeResponse(BaseModel):
    success: bool
    text: str
    provider: Literal["wispr-api", "browser-native", "desktop-native", "fallback"]
    detected_language: Optional[str] = None
    processing_time_ms: Optional[int] = None
    message: Optional[str] = None

class SpeechProviderInfo(BaseModel):
    id: str
    name: str
    type: Literal["cloud-api", "desktop-native", "browser-native"]
    is_available: bool
    description: str
    requires_key: bool
    supported_languages: List[str]

class SpeechProvidersResponse(BaseModel):
    providers: List[SpeechProviderInfo]
    recommended: str
