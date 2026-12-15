"""
Step 3 Verification Script:
Runs the SAME candidate (Sara Ahmed) against TWO different job ads
and two different tones to verify tailoring, JSON structure, and truthfulness.
"""

import json
from pathlib import Path

from utils.generator import generate_application_package

EXAMPLES_DIR = Path(__file__).resolve().parent.parent / "examples"


def print_case_result(title: str, package: dict) -> None:
    analysis = package["analysis"]
    resume = package["resume"]
    cover_letter = package["cover_letter"]
    meta = package["metadata"]

    print("=" * 72)
    print(title)
    print("=" * 72)
    print(f"Tone: {meta['tone']}")
    print(f"Resume Provider: {meta['resume_provider']} (fallback={meta['resume_fallback_used']})")
    print(f"Cover Letter Provider: {meta['cover_letter_provider']} (fallback={meta['cover_letter_fallback_used']})")
    print(f"Target Role: {analysis.get('target_role')} @ {analysis.get('company_name')}")
    print(f"Extracted Keywords: {analysis.get('extracted_keywords')}")
    print(f"Resume Headline: {resume.get('headline')}")
    print(f"Summary: {resume.get('summary')}")
    print(f"Top Skills Order: {resume.get('skills')}")

    experience = resume.get("experience", [])
    if experience:
        first_job = experience[0]
        print(f"First Role: {first_job.get('role')} @ {first_job.get('company')} ({first_job.get('duration')})")
        for bullet in first_job.get("bullets", []):
            print(f"  - {bullet}")

    print(f"\nCover Letter Subject: {cover_letter.get('subject_line')}")
    paragraphs = cover_letter.get("paragraphs", [])
    if paragraphs:
        print(f"Cover Letter Opening Paragraph:\n  {paragraphs[0]}")
    print()


def main() -> None:
    profile = json.loads((EXAMPLES_DIR / "sample_profile.json").read_text(encoding="utf-8"))
    job_1 = (EXAMPLES_DIR / "job_ad_1_python_dev.txt").read_text(encoding="utf-8")
    job_2 = (EXAMPLES_DIR / "job_ad_2_data_analyst.txt").read_text(encoding="utf-8")

    case_1 = generate_application_package(profile=profile, job_ad=job_1, tone="Formal")
    print_case_result("CASE 1: Backend Python Developer (Formal)", case_1)

    case_2 = generate_application_package(profile=profile, job_ad=job_2, tone="Friendly")
    print_case_result("CASE 2: Junior Data Analyst (Friendly)", case_2)


if __name__ == "__main__":
    main()
