"""
Step 4 Verification Script:
1. Runs a deterministic unit test on the keyword evaluator.
2. Runs a live generation + evaluation on Sara Ahmed + Job 1.
"""

import json
from pathlib import Path

from utils.evaluator import evaluate_application, evaluate_keyword_match
from utils.generator import generate_application_package

EXAMPLES_DIR = Path(__file__).resolve().parent.parent / "examples"


def run_unit_test() -> None:
    sample_resume = {
        "headline": "Backend Python Developer",
        "summary": "Experienced in building REST APIs with FastAPI and Docker.",
        "skills": ["Python", "FastAPI", "Docker"],
        "experience": [
            {
                "role": "Developer",
                "company": "Acme",
                "bullets": ["Built FastAPI endpoints and containerized apps with Docker."],
            }
        ],
        "education": [],
    }
    keywords = ["Python", "FastAPI", "Docker", "Kubernetes"]
    report = evaluate_keyword_match(keywords, sample_resume)

    assert report["score_percent"] == 75, f"Expected 75, got {report['score_percent']}"
    assert report["matched_keywords"] == ["Python", "FastAPI", "Docker"]
    assert report["missing_keywords"] == ["Kubernetes"]

    print("=== UNIT TEST: Keyword Match Evaluator ===")
    print(f"Score: {report['score_percent']}% ({report['matched_count']}/{report['total_keywords']})")
    print(f"Matched: {report['matched_keywords']}")
    print(f"Missing: {report['missing_keywords']}\n")


def run_live_test() -> None:
    profile = json.loads((EXAMPLES_DIR / "sample_profile.json").read_text(encoding="utf-8"))
    job_1 = (EXAMPLES_DIR / "job_ad_1_python_dev.txt").read_text(encoding="utf-8")

    package = generate_application_package(profile=profile, job_ad=job_1, tone="Formal")
    evaluation = evaluate_application(package)

    kw = evaluation["keyword_match"]
    cl = evaluation["cover_letter_check"]

    print("=== LIVE TEST: Sara Ahmed -> Backend Python Developer ===")
    print(f"Providers: Resume={package['metadata']['resume_provider']}, CoverLetter={package['metadata']['cover_letter_provider']}")
    print(f"ATS Keyword Match Score: {kw['score_percent']}% ({kw['matched_count']}/{kw['total_keywords']})")
    print(f"Matched Keywords: {kw['matched_keywords']}")
    print(f"Missing Keywords: {kw['missing_keywords']}")
    print(f"Cover Letter Check: passed={cl['passed']}, words={cl['word_count']}, "
          f"company_mentioned={cl['mentions_company']}, role_mentioned={cl['mentions_role']}")


if __name__ == "__main__":
    run_unit_test()
    run_live_test()
