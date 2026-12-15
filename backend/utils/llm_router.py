"""
LLM Router: Calls Gemini first, and automatically falls back to Groq
if Gemini hits a rate limit, quota error, or API failure.
"""

import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
from groq import Groq

# Load environment variables from .env in the project root
load_dotenv()

GEMINI_MODEL = "gemini-3.5-flash-lite"
GROQ_MODEL = "openai/gpt-oss-120b"


def call_gemini(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.3,
    json_mode: bool = False,
) -> str:
    """Send a prompt to Google Gemini and return the text response."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_gemini_api_key_here":
        raise ValueError("GEMINI_API_KEY is missing or not set in .env")

    client = genai.Client(api_key=api_key)
    config_kwargs: dict = {
        "system_instruction": system_prompt,
        "temperature": temperature,
    }
    if json_mode:
        config_kwargs["response_mime_type"] = "application/json"

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=user_prompt,
        config=types.GenerateContentConfig(**config_kwargs),
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")
    return response.text


def call_groq(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.3,
    json_mode: bool = False,
) -> str:
    """Send a prompt to Groq ({GROQ_MODEL}) and return the text response."""
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key == "your_groq_api_key_here":
        raise ValueError("GROQ_API_KEY is missing or not set in .env")

    client = Groq(api_key=api_key)
    request_kwargs: dict = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": temperature,
        "max_completion_tokens": 4096,
    }
    if json_mode:
        request_kwargs["response_format"] = {"type": "json_object"}
        request_kwargs["reasoning_effort"] = "low"

    response = client.chat.completions.create(**request_kwargs)

    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("Groq returned an empty response.")
    return content


def generate_with_fallback(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.3,
    simulate_gemini_limit: bool = False,
    json_mode: bool = False,
) -> dict:
    """
    Try Gemini first. If it fails (e.g., 429 rate limit / quota exceeded),
    automatically switch to Groq.

    Returns a dict with:
      - text: The AI's response string
      - provider: Which model actually answered
      - fallback_used: True if Groq had to rescue Gemini
      - primary_error: Error message from Gemini if fallback was triggered
    """
    try:
        if simulate_gemini_limit:
            raise RuntimeError("Simulated 429 RESOURCE_EXHAUSTED: Gemini quota full")

        text = call_gemini(
            system_prompt,
            user_prompt,
            temperature=temperature,
            json_mode=json_mode,
        )
        return {
            "text": text,
            "provider": f"Gemini ({GEMINI_MODEL})",
            "fallback_used": False,
            "primary_error": None,
        }
    except Exception as gemini_err:
        # Gemini failed or hit its rate limit -> automatically jump to Groq
        print(f"[Router] Gemini failed ({gemini_err}). Falling back to Groq...")
        try:
            text = call_groq(
                system_prompt,
                user_prompt,
                temperature=temperature,
                json_mode=json_mode,
            )
            return {
                "text": text,
                "provider": f"Groq ({GROQ_MODEL})",
                "fallback_used": True,
                "primary_error": str(gemini_err),
            }
        except Exception as groq_err:
            raise RuntimeError(
                f"Both Gemini and Groq failed!\n"
                f"Gemini error: {gemini_err}\n"
                f"Groq error: {groq_err}"
            ) from groq_err
