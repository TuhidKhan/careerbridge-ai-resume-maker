"""
FastAPI Backend Server for CareerBridge Resume & Cover Letter Maker.
Exposes HTTP endpoints so the Next.js frontend can call our Python AI pipeline.
"""

import sys
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Ensure backend/ is on sys.path whether uvicorn is run from root or backend/
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from utils.evaluator import evaluate_application, evaluate_cover_letter  # noqa: E402
from utils.generator import generate_application_package, generate_cover_letter  # noqa: E402

app = FastAPI(
    title="CareerBridge Resume & Cover Letter API",
    version="1.0.0",
)

# Allow Next.js (localhost:3000 and Vercel deployments) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EducationItem(BaseModel):
    degree: str = ""
    institution: str = ""
    year: str = ""


class ExperienceItem(BaseModel):
    role: str = ""
    company: str = ""
    duration: str = ""
    details: str = ""


class CandidateProfile(BaseModel):
    full_name: str = Field(..., min_length=1)
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    education: list[EducationItem] = Field(default_factory=list)
    experience: list[ExperienceItem] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)


ToneOption = Literal["Formal", "Friendly", "Confident"]


class GenerateRequest(BaseModel):
    profile: CandidateProfile
    job_ad: str = Field(..., min_length=20)
    tone: ToneOption = "Formal"
    simulate_gemini_limit: bool = False


class RegenerateCoverLetterRequest(BaseModel):
    profile: CandidateProfile
    job_ad: str = Field(..., min_length=20)
    tone: ToneOption = "Friendly"
    extracted_keywords: list[str] = Field(default_factory=list)
    simulate_gemini_limit: bool = False


@app.get("/")
@app.get("/api/health")
def health_check() -> dict:
    """Simple endpoint to verify the Python backend is running."""
    return {
        "status": "ok",
        "service": "CareerBridge Resume & Cover Letter API",
    }


@app.post("/api/generate")
def generate_endpoint(request: GenerateRequest) -> dict:
    """
    Generate a tailored resume, cover letter, and evaluation report
    from the candidate's profile and job advertisement.
    """
    try:
        profile_dict = request.profile.model_dump()
        package = generate_application_package(
            profile=profile_dict,
            job_ad=request.job_ad,
            tone=request.tone,
            simulate_gemini_limit=request.simulate_gemini_limit,
        )
        evaluation = evaluate_application(package)
        return {
            **package,
            "evaluation": evaluation,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/regenerate-cover-letter")
def regenerate_cover_letter_endpoint(request: RegenerateCoverLetterRequest) -> dict:
    """
    Regenerate only the cover letter (for example, when the user switches tone
    from Formal to Friendly and clicks 'Try Again').
    """
    try:
        profile_dict = request.profile.model_dump()
        cover_out = generate_cover_letter(
            profile=profile_dict,
            job_ad=request.job_ad,
            tone=request.tone,
            extracted_keywords=request.extracted_keywords,
            simulate_gemini_limit=request.simulate_gemini_limit,
        )
        cover_check = evaluate_cover_letter(cover_letter=cover_out["cover_letter"])
        return {
            "cover_letter": cover_out["cover_letter"],
            "cover_letter_check": cover_check,
            "metadata": {
                "tone": request.tone,
                "cover_letter_provider": cover_out["provider"],
                "cover_letter_fallback_used": cover_out["fallback_used"],
            },
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
