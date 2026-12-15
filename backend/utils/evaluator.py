"""
Simple Evaluation Helpers:
Checks how well the generated resume matches the job ad's extracted keywords
and verifies basic cover letter quality (word count, greeting, sign-off, company mention).
"""

import re


def resume_to_searchable_text(resume: dict) -> str:
    """Flatten all resume sections into a single lowercase string for keyword matching."""
    parts: list[str] = [
        str(resume.get("full_name", "")),
        str(resume.get("headline", "")),
        str(resume.get("summary", "")),
        " ".join(str(skill) for skill in resume.get("skills", [])),
    ]

    for exp in resume.get("experience", []):
        parts.append(str(exp.get("role", "")))
        parts.append(str(exp.get("company", "")))
        parts.extend(str(bullet) for bullet in exp.get("bullets", []))

    for edu in resume.get("education", []):
        parts.append(str(edu.get("degree", "")))
        parts.append(str(edu.get("institution", "")))

    return " ".join(parts).lower()


def _keyword_in_text(keyword: str, text_lower: str) -> bool:
    """
    Check if a keyword appears in text_lower using whole-token boundaries
    (so 'SQL' does not falsely match 'MySQL', and handles simple trailing 's').
    """
    kw = keyword.strip().lower()
    if not kw:
        return False

    pattern = rf"(?<!\w){re.escape(kw)}s?(?!\w)"
    if re.search(pattern, text_lower):
        return True

    # Also handle plural keyword vs singular in text (e.g. "Unit Tests" vs "unit test")
    if kw.endswith("s") and len(kw) > 3:
        singular_pattern = rf"(?<!\w){re.escape(kw[:-1])}s?(?!\w)"
        if re.search(singular_pattern, text_lower):
            return True

    return False


def evaluate_keyword_match(extracted_keywords: list[str], resume: dict) -> dict:
    """
    Compare the job ad's extracted keywords against the generated resume.
    Returns match score %, matched keywords, and missing keywords.
    """
    # Deduplicate keywords case-insensitively while preserving order
    unique_keywords: list[str] = []
    seen: set[str] = set()
    for kw in extracted_keywords:
        cleaned = str(kw).strip()
        if cleaned and cleaned.lower() not in seen:
            seen.add(cleaned.lower())
            unique_keywords.append(cleaned)

    if not unique_keywords:
        return {
            "score_percent": 0,
            "matched_count": 0,
            "total_keywords": 0,
            "matched_keywords": [],
            "missing_keywords": [],
        }

    searchable_text = resume_to_searchable_text(resume)
    matched: list[str] = []
    missing: list[str] = []

    for kw in unique_keywords:
        if _keyword_in_text(kw, searchable_text):
            matched.append(kw)
        else:
            missing.append(kw)

    score_percent = round((len(matched) / len(unique_keywords)) * 100)
    return {
        "score_percent": score_percent,
        "matched_count": len(matched),
        "total_keywords": len(unique_keywords),
        "matched_keywords": matched,
        "missing_keywords": missing,
    }


def evaluate_cover_letter(
    cover_letter: dict,
    target_company: str = "",
    target_role: str = "",
) -> dict:
    """Run simple structural and relevance checks on the generated cover letter."""
    full_text = str(cover_letter.get("full_text", "")).strip()
    if not full_text:
        full_text = " ".join(str(p) for p in cover_letter.get("paragraphs", []))

    words = re.findall(r"\b\w+\b", full_text)
    word_count = len(words)
    text_lower = full_text.lower()

    has_greeting = bool(str(cover_letter.get("greeting", "")).strip())
    has_sign_off = bool(str(cover_letter.get("sign_off", "")).strip())
    mentions_company = bool(target_company and target_company.strip().lower() in text_lower)
    mentions_role = bool(target_role and target_role.strip().lower() in text_lower)
    length_ok = 150 <= word_count <= 400

    passed = has_greeting and has_sign_off and length_ok and (
        mentions_company if target_company else True
    )

    return {
        "word_count": word_count,
        "length_ok": length_ok,
        "has_greeting": has_greeting,
        "has_sign_off": has_sign_off,
        "mentions_company": mentions_company,
        "mentions_role": mentions_role,
        "passed": passed,
    }


def evaluate_application(package: dict) -> dict:
    """Evaluate both resume keyword alignment and cover letter quality."""
    analysis = package.get("analysis", {})
    resume = package.get("resume", {})
    cover_letter = package.get("cover_letter", {})

    keyword_report = evaluate_keyword_match(
        extracted_keywords=analysis.get("extracted_keywords", []),
        resume=resume,
    )
    cover_report = evaluate_cover_letter(
        cover_letter=cover_letter,
        target_company=analysis.get("company_name", ""),
        target_role=analysis.get("target_role", ""),
    )

    return {
        "keyword_match": keyword_report,
        "cover_letter_check": cover_report,
    }
