from app.services.voice_agent.evaluator import evaluate_voice_agent
from collections import defaultdict

res = evaluate_voice_agent()
print("=" * 60)
print(f"BENCHMARK RESULTS: {res.accuracy}% ({res.passed_tests}/{res.total_tests})")
print("=" * 60)

by_cat = defaultdict(list)
for s in res.failed_samples:
    by_cat[s['category']].append(s)

for cat, items in by_cat.items():
    print(f"\n--- {cat} ({len(items)} failed) ---")
    for s in items:
        print(f"  • '{s['text']}' => Expected: {s['expected_intent']} | Got: {s['actual_intent']}")
