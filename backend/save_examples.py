"""
Step 7 Deliverables Script:
Generates and saves 3 tailored example outputs into examples/outputs/
for documentation and review.
"""

import json
from pathlib import Path

from utils.evaluator import evaluate_application
from utils.generator import generate_application_package

ROOT_DIR = Path(__file__).resolve().parent.parent
EXAMPLES_DIR = ROOT_DIR / "examples"
OUTPUTS_DIR = EXAMPLES_DIR / "outputs"


def format_markdown_example(title: str, package: dict, evaluation: dict) -> str:
    analysis = package["analysis"]
    resume = package["resume"]
    cover = package["cover_letter"]
    meta = package["metadata"]
    kw = evaluation["keyword_match"]
    cl = evaluation["cover_letter_check"]

    lines: list[str] = [
        f"# {title}",
        "",
        "## Generation & Evaluation Summary",
        f"- **Target Role:** {analysis.get('target_role')} at {analysis.get('company_name')}",
        f"- **Tone:** {meta['tone']}",
        f"- **Resume Provider:** {meta['resume_provider']} (fallback={meta['resume_fallback_used']})",
        f"- **Cover Letter Provider:** {meta['cover_letter_provider']} (fallback={meta['cover_letter_fallback_used']})",
        f"- **ATS Keyword Match Score:** {kw['score_percent']}% ({kw['matched_count']}/{kw['total_keywords']})",
        f"- **Matched Keywords:** {', '.join(kw['matched_keywords'])}",
        f"- **Missing Keywords:** {', '.join(kw['missing_keywords']) if kw['missing_keywords'] else 'None'}",
        f"- **Cover Letter Word Count:** {cl['word_count']} words",
        "",
        "---",
        "",
        "## Tailored Resume",
        f"### {resume.get('full_name')}",
        f"**{resume.get('headline')}**",
        "",
        f"**Summary:** {resume.get('summary')}",
        "",
        f"**Skills:** {', '.join(resume.get('skills', []))}",
        "",
        "### Experience",
    ]

    for exp in resume.get("experience", []):
        lines.append(f"- **{exp.get('role')}** — {exp.get('company')} ({exp.get('duration')})")
        for bullet in exp.get("bullets", []):
            lines.append(f"  - {bullet}")

    lines.append("")
    lines.append("### Education")
    for edu in resume.get("education", []):
        lines.append(f"- **{edu.get('degree')}** — {edu.get('institution')} ({edu.get('year')})")

    lines.extend([
        "",
        "---",
        "",
        "## Tailored Cover Letter",
        f"**Subject:** {cover.get('subject_line')}",
        "",
        cover.get("full_text", ""),
        "",
    ])
    return "\n".join(lines)


def main() -> None:
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)

    profile = json.loads((EXAMPLES_DIR / "sample_profile.json").read_text(encoding="utf-8"))
    job_1 = (EXAMPLES_DIR / "job_ad_1_python_dev.txt").read_text(encoding="utf-8")
    job_2 = (EXAMPLES_DIR / "job_ad_2_data_analyst.txt").read_text(encoding="utf-8")

    cases = [
        ("example_1_backend_python_formal.md", "Example 1: Backend Python Developer (Formal)", job_1, "Formal"),
        ("example_2_data_analyst_friendly.md", "Example 2: Junior Data Analyst (Friendly)", job_2, "Friendly"),
        ("example_3_backend_python_confident.md", "Example 3: Backend Python Developer (Confident)", job_1, "Confident"),
    ]

    for filename, title, job_ad, tone in cases:
        package = generate_application_package(profile=profile, job_ad=job_ad, tone=tone)
        evaluation = evaluate_application(package)
        md_content = format_markdown_example(title, package, evaluation)
        out_path = OUTPUTS_DIR / filename
        out_path.write_text(md_content, encoding="utf-8")
        print(f"Saved {filename} (ATS Score: {evaluation['keyword_match']['score_percent']}%)")


if __name__ == "__main__":
    main()
