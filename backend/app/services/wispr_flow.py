"""
Wispr Flow Voice Interface API Service.
Integrates with Wispr Flow's official Voice Interface API (https://platform-api.wisprflow.ai/api/v1/dash/api)
for context-aware, low-latency grocery speech transcription with custom dictionary context
loaded from the live PostgreSQL shop inventory.
"""
import httpx
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session

from app.config import settings
from app.services.catalog_queries import get_shop_inventory_items


def get_grocery_dictionary_context(
    db: Optional[Session] = None,
    shop_id: Optional[str] = None,
) -> List[str]:
    """Generates grocery-tailored dictionary context to prevent phonetic misspellings in Wispr Flow."""
    base_terms = [
        "Kirana", "Kirana Connect", "Brodipet", "Arundelpet", "Guntur",
        "Sona Masoori", "Basmati", "Kandi Pappu", "Toor Dal", "Minapa Pappu",
        "Pesara Pappu", "Freedom Oil", "Sunflower Oil", "Aashirvaad Atta",
        "Sangam Milk", "Heritage Curd", "Vijaya Ghee", "Tata Salt", "Crystal Sugar",
        "kg", "kilos", "litre", "litres", "packet", "packets",
    ]
    if db is not None and shop_id:
        prods = get_shop_inventory_items(db, shop_id)
        for p in prods[:15]:
            base_terms.append(p["name"])
            if p.get("name_te"):
                base_terms.append(p["name_te"])
    return list(dict.fromkeys(base_terms))[:40]


def is_wispr_flow_configured() -> bool:
    """Returns True if official Wispr Flow API credentials are set on the backend."""
    return bool(settings.WISPR_FLOW_API_KEY and len(settings.WISPR_FLOW_API_KEY.strip()) > 5)


async def transcribe_with_wispr(
    audio_base64: str,
    language: Optional[str] = "auto",
    shop_id: Optional[str] = "shop_1",
    db: Optional[Session] = None,
) -> Dict[str, Any]:
    """
    Sends base64 audio to official Wispr Flow Voice Interface API endpoint.
    If unconfigured or on error, provides clear diagnostic message.
    """
    if not is_wispr_flow_configured():
        return {
            "success": False,
            "text": "",
            "provider": "fallback",
            "message": "WISPR_FLOW_API_KEY is not configured on the backend. Please use browser Web Speech API or the Wispr Flow Desktop App.",
        }

    dictionary_terms = get_grocery_dictionary_context(db=db, shop_id=shop_id)
    headers = {
        "Authorization": f"Bearer {settings.WISPR_FLOW_API_KEY.strip()}",
        "Content-Type": "application/json",
    }

    lang_array = []
    if language and language != "auto":
        iso_code = language.split("-")[0]
        lang_array = [iso_code]

    payload = {
        "audio": audio_base64,
        "language": lang_array,
        "context": {
            "app": {
                "name": "Kirana Connect",
                "type": "ai",
            },
            "dictionary_context": dictionary_terms,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(settings.WISPR_FLOW_API_URL, json=payload, headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                return {
                    "success": True,
                    "text": data.get("text", "").strip(),
                    "provider": "wispr-api",
                    "detected_language": data.get("detected_language"),
                    "processing_time_ms": data.get("total_time"),
                }
            elif resp.status_code in (401, 403):
                return {
                    "success": False,
                    "text": "",
                    "provider": "fallback",
                    "message": f"Wispr Flow API authentication failed (HTTP {resp.status_code}). Please verify WISPR_FLOW_API_KEY.",
                }
            else:
                return {
                    "success": False,
                    "text": "",
                    "provider": "fallback",
                    "message": f"Wispr Flow API returned error status {resp.status_code}: {resp.text}",
                }
    except Exception as exc:
        return {
            "success": False,
            "text": "",
            "provider": "fallback",
            "message": f"Wispr Flow API connection error: {str(exc)}",
        }
