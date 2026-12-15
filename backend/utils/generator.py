"""
Application Generator: Loads prompt templates and orchestrates tailored
resume and cover letter generation via the Gemini -> Groq fallback router.
"""

import json
import re
from pathlib import Path

from utils.llm_router import generate_with_fallback

PROMPTS_DIR = Path(__file__).resolve().parent.parent / "prompts"

TONE_TEMPERATURES = {
    "formal": 0.55,
    "friendly": 0.70,
    "confident": 0.70,
}


def load_prompt(filename: str) -> str:
    """Read a system prompt template file from backend/prompts/."""
    prompt_path = PROMPTS_DIR / filename
    return prompt_path.read_text(encoding="utf-8")


def parse_json_response(raw_text: str) -> dict:
    """
    Strip optional markdown code fences (```json ... ```) and parse JSON safely.
    """
    cleaned = raw_text.strip()
    fence_match = re.match(r"^```(?:json)?\s*\n?(.*?)\n?```$", cleaned, flags=re.DOTALL | re.IGNORECASE)
    if fence_match:
        cleaned = fence_match.group(1).strip()

    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Model did not return valid JSON: {exc}\nRaw output:\n{raw_text}") from exc

    if not isinstance(data, dict):
        raise ValueError(f"Expected a JSON object (dict), got {type(data).__name__}.")
    return data


def build_resume_user_prompt(profile: dict, job_ad: str, tone: str) -> str:
    """Format the untrusted user inputs (profile, job ad, tone) for resume generation."""
    return (
        f"REQUESTED TONE: {tone}\n\n"
        f"CANDIDATE PROFILE (JSON):\n"
        f"{json.dumps(profile, indent=2, ensure_ascii=False)}\n\n"
        f"JOB ADVERTISEMENT:\n"
        f"{job_ad.strip()}\n"
    )


def build_cover_letter_user_prompt(
    profile: dict,
    job_ad: str,
    tone: str,
    extracted_keywords: list[str] | None = None,
) -> str:
    """Format user inputs and extracted keywords for cover letter generation."""
    keywords_block = ""
    if extracted_keywords:
        keywords_block = (
            "IMPORTANT ATS KEYWORDS TO WEAVE IN NATURALLY (ONLY WHERE TRUTHFUL):\n"
            f"{json.dumps(extracted_keywords, ensure_ascii=False)}\n\n"
        )

    return (
        f"REQUESTED TONE: {tone}\n\n"
        f"{keywords_block}"
        f"CANDIDATE PROFILE (JSON):\n"
        f"{json.dumps(profile, indent=2, ensure_ascii=False)}\n\n"
        f"JOB ADVERTISEMENT:\n"
        f"{job_ad.strip()}\n"
    )


def generate_resume(
    profile: dict,
    job_ad: str,
    tone: str = "Formal",
    simulate_gemini_limit: bool = False,
) -> dict:
    """Generate structured job-ad analysis and tailored resume JSON."""
    system_prompt = load_prompt("resume_prompt.txt")
    user_prompt = build_resume_user_prompt(profile=profile, job_ad=job_ad, tone=tone)

    llm_result = generate_with_fallback(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        temperature=0.25,
        simulate_gemini_limit=simulate_gemini_limit,
        json_mode=True,
    )
    parsed = parse_json_response(llm_result["text"])
    return {
        "analysis": parsed.get("analysis", {}),
        "resume": parsed.get("resume", {}),
        "provider": llm_result["provider"],
        "fallback_used": llm_result["fallback_used"],
        "primary_error": llm_result["primary_error"],
    }


def generate_cover_letter(
    profile: dict,
    job_ad: str,
    tone: str = "Formal",
    extracted_keywords: list[str] | None = None,
    simulate_gemini_limit: bool = False,
) -> dict:
    """Generate a tailored cover letter in the requested tone."""
    system_prompt = load_prompt("cover_letter_prompt.txt")
    user_prompt = build_cover_letter_user_prompt(
        profile=profile,
        job_ad=job_ad,
        tone=tone,
        extracted_keywords=extracted_keywords,
    )
    temperature = TONE_TEMPERATURES.get(tone.strip().lower(), 0.6)

    llm_result = generate_with_fallback(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        temperature=temperature,
        simulate_gemini_limit=simulate_gemini_limit,
        json_mode=True,
    )
    parsed = parse_json_response(llm_result["text"])
    if not parsed.get("full_text"):
        parts = [
            parsed.get("greeting", "").strip(),
            *[p.strip() for p in parsed.get("paragraphs", []) if p.strip()],
            f"{parsed.get('sign_off', '').strip()}\n{parsed.get('signature', '').strip()}".strip(),
        ]
        parsed["full_text"] = "\n\n".join(part for part in parts if part)
    return {
        "cover_letter": parsed,
        "provider": llm_result["provider"],
        "fallback_used": llm_result["fallback_used"],
        "primary_error": llm_result["primary_error"],
    }


def generate_application_package(
    profile: dict,
    job_ad: str,
    tone: str = "Formal",
    simulate_gemini_limit: bool = False,
) -> dict:
    """
    Full pipeline:
      1. Analyze job ad + generate tailored resume (low temperature for factual accuracy).
      2. Pass extracted keywords into cover letter generation (tone-adjusted temperature).
      3. Return combined package with provider metadata.
    """
    resume_out = generate_resume(
        profile=profile,
        job_ad=job_ad,
        tone=tone,
        simulate_gemini_limit=simulate_gemini_limit,
    )
    extracted_keywords = resume_out["analysis"].get("extracted_keywords", [])

    cover_out = generate_cover_letter(
        profile=profile,
        job_ad=job_ad,
        tone=tone,
        extracted_keywords=extracted_keywords,
        simulate_gemini_limit=simulate_gemini_limit,
    )

    return {
        "analysis": resume_out["analysis"],
        "resume": resume_out["resume"],
        "cover_letter": cover_out["cover_letter"],
        "metadata": {
            "tone": tone,
            "resume_provider": resume_out["provider"],
            "resume_fallback_used": resume_out["fallback_used"],
            "cover_letter_provider": cover_out["provider"],
            "cover_letter_fallback_used": cover_out["fallback_used"],
        },
    }
