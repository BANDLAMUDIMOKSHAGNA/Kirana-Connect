from fastapi import APIRouter, HTTPException
from app.schemas.voice import (
    VoiceProcessRequest, 
    VoiceProcessResponse,
    WisprTranscribeRequest,
    WisprTranscribeResponse,
    SpeechProvidersResponse,
    SpeechProviderInfo
)
from app.services.gemini_ai import parse_voice_with_gemini
from app.services.catalog_matcher import match_extracted_items_to_catalog
from app.services.wispr_flow import transcribe_with_wispr, is_wispr_flow_configured
from app.database import db

router = APIRouter(prefix="/voice", tags=["Voice AI"])

@router.get("/providers", response_model=SpeechProvidersResponse)
def get_voice_providers():
    """Returns the list of available voice input methods and their configuration status."""
    has_wispr_api = is_wispr_flow_configured()
    providers = [
        SpeechProviderInfo(
            id="wispr-desktop",
            name="Wispr Flow Desktop App (Native Dictation)",
            type="desktop-native",
            is_available=True,
            description="Focus the input area and press your system Wispr Flow hotkey (e.g. CapsLock or Fn) to dictate naturally.",
            requires_key=False,
            supported_languages=["te", "hi", "en", "mixed"]
        ),
        SpeechProviderInfo(
            id="browser-native",
            name="Browser Speech Recognition (Web Speech API)",
            type="browser-native",
            is_available=True,
            description="High-speed client microphone speech-to-text with real-time waveform and listening animations.",
            requires_key=False,
            supported_languages=["te-IN", "hi-IN", "en-IN"]
        ),
        SpeechProviderInfo(
            id="wispr-api",
            name="Wispr Flow Voice Interface Cloud API",
            type="cloud-api",
            is_available=has_wispr_api,
            description="Official platform-api.wisprflow.ai integration with custom Kirana grocery dictionary context.",
            requires_key=True,
            supported_languages=["en", "hi", "te"]
        )
    ]
    recommended = "wispr-api" if has_wispr_api else "browser-native"
    return SpeechProvidersResponse(providers=providers, recommended=recommended)

@router.post("/transcribe", response_model=WisprTranscribeResponse)
async def transcribe_audio_endpoint(request: WisprTranscribeRequest):
    """
    Transcribes audio via the official Wispr Flow Voice Interface API when configured.
    Falls back gracefully with actionable status messages.
    """
    result = await transcribe_with_wispr(
        audio_base64=request.audio_base64,
        language=request.language,
        shop_id=request.shop_id
    )
    return WisprTranscribeResponse(**result)

@router.post("/process", response_model=VoiceProcessResponse)
async def process_voice_order(request: VoiceProcessRequest):
    shop = db.get_shop(request.shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail=f"Selected Kirana shop '{request.shop_id}' not found.")
        
    # Step 3: Understand customer request using Gemini AI
    gemini_result = await parse_voice_with_gemini(request.text, request.language)
    
    # Step 4: Identify items in the selected shop's verified catalog
    matched_items, ambiguous_items, unmatched_items = match_extracted_items_to_catalog(
        shop_id=request.shop_id,
        extracted_items=gemini_result.items
    )
    
    # Step 5 & 6: Compute confirmed prices strictly from verified DB catalog
    total_bill = sum(item.item_total for item in matched_items)
    
    # Generate conversational assistant response in user's chosen language context
    response_lines = []
    if matched_items:
        items_summary = ", ".join([f"{m.requested_quantity} {m.unit} {m.product_name}" for m in matched_items])
        if request.language == "te-IN":
            response_lines.append(f"మీరు అడిగిన వస్తువులను గుర్తించాను: {items_summary}.")
            response_lines.append(f"{shop['name']} నుండి మొత్తం ధర ₹{total_bill:.2f}.")
            response_lines.append("ఈ వస్తువులను కార్ట్‌కు జోడించాలనుకుంటున్నారా?")
        elif request.language == "hi-IN":
            response_lines.append(f"मैंने आपके सामान को पहचान लिया है: {items_summary}.")
            response_lines.append(f"{shop['name']} से कुल मूल्य ₹{total_bill:.2f} है।")
            response_lines.append("क्या आप इन्हें अपने कार्ट में जोड़ना चाहते हैं?")
        else:
            response_lines.append(f"I understood your request: {items_summary}.")
            response_lines.append(f"Total from {shop['name']} is ₹{total_bill:.2f}.")
            response_lines.append("Would you like to add these to your cart?")

    if ambiguous_items:
        for amb in ambiguous_items:
            response_lines.append(amb.message)
            
    if unmatched_items:
        unmatched_str = ", ".join(unmatched_items)
        if request.language == "te-IN":
            response_lines.append(f"క్షమించండి, {shop['name']} వద్ద ఈ వస్తువులు దొరకలేదు: {unmatched_str}.")
        elif request.language == "hi-IN":
            response_lines.append(f"क्षमा करें, {shop['name']} में यह सामान उपलब्ध नहीं है: {unmatched_str}।")
        else:
            response_lines.append(f"Sorry, {unmatched_str} could not be found in {shop['name']}'s catalog.")

    if not matched_items and not ambiguous_items:
        if request.language == "te-IN":
            response_lines.append("మీరు చెప్పిన వస్తువులు అర్థం కాలేదు. దయచేసి మళ్ళీ చెప్పండి (ఉదా: 'రెండు కిలోల బియ్యం మరియు ఒక లీటర్ నూనె').")
        else:
            response_lines.append("Could not recognize grocery items. Please try saying, for example: '2 kg rice and 1 litre sunflower oil'.")

    assistant_message = " ".join(response_lines)
    can_add = len(matched_items) > 0 and all(item.in_stock for item in matched_items)
    
    return VoiceProcessResponse(
        recognized_text=request.text,
        language=request.language,
        action=gemini_result.action,
        raw_ai_items=gemini_result.items,
        matched_items=matched_items,
        ambiguous_items=ambiguous_items,
        unmatched_items=unmatched_items,
        calculated_total=round(total_bill, 2),
        assistant_response=assistant_message,
        can_add_to_cart=can_add
    )
