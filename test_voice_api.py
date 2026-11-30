import urllib.request
import json

tests = [
    # English
    "Add 2 kg sona masoori rice",
    "Show nearby shops",
    "Go to homepage",
    "Clear my cart",
    # Telugu
    "రెండు కిలోల బియ్యం కార్ట్‌లో వేయి",
    "దగ్గరలో ఉన్న షాపులు చూపించు",
    "నా కార్ట్ చూపించు",
    # Hindi
    "दो किलो चावल कार्ट में डालो",
    "किराना स्टोर खोजो",
    "चेकआउट पर जाओ",
    # Tenglish
    "Rice cart lo pettu",
    "Shop open chey",
    # Hinglish
    "Chawal cart me daalo",
    "Order place karo"
]

print("=" * 70)
print("TESTING MULTILINGUAL VOICE AGENT LIVE API (http://127.0.0.1:8000)")
print("=" * 70)

for text in tests:
    req = urllib.request.Request(
        "http://127.0.0.1:8000/voice/agent/understand",
        data=json.dumps({"text": text}).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        intent = data["intent"]
        conf = data["confidence"]
        lang = data["detected_language"]
        act = data["action"]["type"]
        reply = data["speech_response"]
        print(f"🎤 '{text}'")
        print(f"   ↳ Intent: {intent} (Conf: {conf}) | Lang: {lang} | Action: {act}")
        print(f"   ↳ Reply: {reply}")
        print("-" * 70)
