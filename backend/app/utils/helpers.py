"""
Kirana Connect Utility Functions & Helpers.
"""
import math
import re

def format_currency_inr(amount: float) -> str:
    """Formats a float value into Indian Rupee representation (e.g. ₹1,250.00)."""
    return f"₹{amount:,.2f}"

def validate_indian_phone(phone: str) -> bool:
    """Validates 10-digit Indian mobile number."""
    clean = re.sub(r"[^\d]", "", phone)
    return bool(re.match(r"^[6-9]\d{9}$", clean))

def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates geodesic distance in kilometers between customer and Kirana store."""
    R = 6371.0 # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)
