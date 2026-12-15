"""
Quick test script for Step 2:
1. Tests Gemini as primary.
2. Simulates a Gemini rate-limit error to prove Groq fallback works automatically.
"""

from utils.llm_router import generate_with_fallback

SYSTEM_PROMPT = "You are a helpful career coach. Reply in 1-2 short sentences."
USER_PROMPT = "Why should a job seeker tailor their resume to each job advertisement?"

print("=== TEST 1: Normal call (Primary: Gemini) ===")
result1 = generate_with_fallback(SYSTEM_PROMPT, USER_PROMPT, temperature=0.3)
print("Provider used:", result1["provider"])
print("Fallback used:", result1["fallback_used"])
print("Answer:", result1["text"])

print("\n=== TEST 2: Simulated Gemini Quota Full (Fallback: Groq) ===")
result2 = generate_with_fallback(
    SYSTEM_PROMPT,
    USER_PROMPT,
    temperature=0.3,
    simulate_gemini_limit=True,
)
print("Provider used:", result2["provider"])
print("Fallback used:", result2["fallback_used"])
print("Primary error:", result2["primary_error"])
print("Answer:", result2["text"])
