"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Check,
  Copy,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import CoverLetterView from "@/components/CoverLetterView";
import ResumeTemplates, {
  ACCENT_COLORS,
  TEMPLATE_REGISTRY,
  TemplateThumbnail,
  resumeToPlainText,
} from "@/components/ResumeTemplates";
import {
  ApplicationResponse,
  CandidateProfile,
  SAMPLE_JOB_AD,
  SAMPLE_PROFILE,
  TemplateId,
  ToneOption,
} from "@/lib/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://careerbridge-ai-resume-maker.vercel.app";

const EMPTY_PROFILE: CandidateProfile = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  education: [{ degree: "", institution: "", year: "" }],
  experience: [{ role: "", company: "", duration: "", details: "" }],
  skills: [],
};

const TONES: ToneOption[] = ["Formal", "Friendly", "Confident"];

function MatchScoreRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center w-20 h-20 shrink-0">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-slate-200"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="text-indigo-600 transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-base font-extrabold text-slate-900 leading-none">
          {clamped}%
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
          Match
        </span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [profile, setProfile] = useState<CandidateProfile>(EMPTY_PROFILE);
  const [skillsInput, setSkillsInput] = useState<string>("");
  const [jobAd, setJobAd] = useState<string>("");
  const [tone, setTone] = useState<ToneOption>("Formal");

  const [activeTab, setActiveTab] = useState<"resume" | "cover_letter">("resume");
  const [templateId, setTemplateId] = useState<TemplateId>("classic");
  const [accentColor, setAccentColor] = useState<string>(ACCENT_COLORS[0].hex);

  const handleSelectAccentColor = (hex: string) => {
    setAccentColor(hex);
    if (typeof document !== "undefined") {
      document.documentElement.style.setProperty("--resume-accent", hex);
    }
  };

  const [result, setResult] = useState<ApplicationResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isRegeneratingLetter, setIsRegeneratingLetter] =
    useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  const handleLoadSample = () => {
    setProfile(SAMPLE_PROFILE);
    setSkillsInput(SAMPLE_PROFILE.skills.join(", "));
    setJobAd(SAMPLE_JOB_AD);
    setErrorMessage("");
  };

  const parseSkills = (raw: string): string[] =>
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const buildPayloadProfile = (): CandidateProfile => ({
    ...profile,
    skills: parseSkills(skillsInput),
    education: profile.education.filter(
      (e) => e.degree.trim() || e.institution.trim()
    ),
    experience: profile.experience.filter(
      (e) => e.role.trim() || e.company.trim() || e.details.trim()
    ),
  });

  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setIsGenerating(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: buildPayloadProfile(),
          job_ad: jobAd,
          tone,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Failed to generate application.");
      }

      setResult(data as ApplicationResponse);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "Failed to fetch" || !msg) {
        setErrorMessage(
          `Cannot reach the Python backend at ${API_BASE_URL}. Make sure FastAPI is running on port 8000.`
        );
      } else {
        setErrorMessage(msg);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateCoverLetter = async (newTone: ToneOption) => {
    if (!result) return;
    setTone(newTone);
    setErrorMessage("");
    setIsRegeneratingLetter(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/regenerate-cover-letter`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: buildPayloadProfile(),
            job_ad: jobAd,
            tone: newTone,
            extracted_keywords: result.analysis.extracted_keywords || [],
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Failed to regenerate cover letter.");
      }

      setResult({
        ...result,
        cover_letter: data.cover_letter,
        evaluation: {
          ...result.evaluation,
          cover_letter_check: data.cover_letter_check,
        },
        metadata: {
          ...result.metadata,
          tone: data.metadata.tone,
          cover_letter_provider: data.metadata.cover_letter_provider,
          cover_letter_fallback_used: data.metadata.cover_letter_fallback_used,
        },
      });
      setActiveTab("cover_letter");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to regenerate cover letter."
      );
    } finally {
      setIsRegeneratingLetter(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    const text =
      activeTab === "resume"
        ? resumeToPlainText(result.resume)
        : result.cover_letter.full_text;

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  const updateEducation = (
    index: number,
    field: "degree" | "institution" | "year",
    value: string
  ) => {
    const updated = [...profile.education];
    updated[index] = { ...updated[index], [field]: value };
    setProfile({ ...profile, education: updated });
  };

  const updateExperience = (
    index: number,
    field: "role" | "company" | "duration" | "details",
    value: string
  ) => {
    const updated = [...profile.experience];
    updated[index] = { ...updated[index], [field]: value };
    setProfile({ ...profile, experience: updated });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/40 to-white text-slate-900">
      {/* Header */}
      <header className="no-print bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Briefcase className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900 block leading-tight">
                CareerBridge
              </span>
              <span className="text-xs font-medium text-slate-500">
                Resume &amp; Cover Letter Studio
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 transition-colors min-h-[42px]"
          >
            <Sparkles className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            Load Sample Profile &amp; Job
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-10">
        {/* Hero Heading */}
        <div className="no-print mb-9 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Tailor Your Resume &amp; Cover Letter in Seconds
          </h1>
          <p className="text-base text-slate-600 mt-2.5">
            Match your real experience to any job advertisement with ATS keyword
            scoring and instant resume templates.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Input Form */}
          <section
            aria-labelledby="form-heading"
            className="no-print lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl shadow-sm p-6 sm:p-8"
          >
            <div className="mb-6 pb-4 border-b border-slate-100">
              <h2
                id="form-heading"
                className="text-lg font-bold text-slate-900"
              >
                Candidate Details &amp; Job Ad
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Enter your real background and paste the target job description.
              </p>
            </div>

            <form
              onSubmit={handleGenerate}
              aria-labelledby="form-heading"
              className="space-y-7"
            >
              {/* Personal Info */}
              <fieldset className="space-y-4">
                <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
                  <User className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  Personal Information
                </legend>

                <div>
                  <label
                    htmlFor="full_name"
                    className="block text-sm font-semibold text-slate-700 mb-1.5"
                  >
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    required
                    autoComplete="name"
                    value={profile.full_name}
                    onChange={(e) =>
                      setProfile({ ...profile, full_name: e.target.value })
                    }
                    placeholder="e.g. Sara Ahmed"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 min-h-[46px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-slate-700 mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 min-h-[46px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-slate-700 mb-1.5"
                    >
                      Phone
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile({ ...profile, phone: e.target.value })
                      }
                      placeholder="+92 300 1234567"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 min-h-[46px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="location"
                      className="block text-sm font-semibold text-slate-700 mb-1.5"
                    >
                      Location
                    </label>
                    <input
                      id="location"
                      name="location"
                      type="text"
                      value={profile.location}
                      onChange={(e) =>
                        setProfile({ ...profile, location: e.target.value })
                      }
                      placeholder="City, Country"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 min-h-[46px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="linkedin"
                      className="block text-sm font-semibold text-slate-700 mb-1.5"
                    >
                      LinkedIn URL
                    </label>
                    <input
                      id="linkedin"
                      name="linkedin"
                      type="text"
                      value={profile.linkedin}
                      onChange={(e) =>
                        setProfile({ ...profile, linkedin: e.target.value })
                      }
                      placeholder="linkedin.com/in/username"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 min-h-[46px]"
                    />
                  </div>
                </div>
              </fieldset>

              {/* Skills */}
              <div>
                <label
                  htmlFor="skills"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Skills (comma-separated) <span aria-hidden="true">*</span>
                </label>
                <input
                  id="skills"
                  name="skills"
                  type="text"
                  required
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="Python, FastAPI, SQL, Docker, Git"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 min-h-[46px]"
                />
              </div>

              {/* Experience */}
              <fieldset className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
                    <Briefcase
                      className="w-4 h-4 text-indigo-600"
                      aria-hidden="true"
                    />
                    Experience
                  </legend>
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        experience: [
                          ...profile.experience,
                          { role: "", company: "", duration: "", details: "" },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add Role
                  </button>
                </div>

                {profile.experience.map((exp, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">
                        Role #{idx + 1}
                      </span>
                      {profile.experience.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProfile({
                              ...profile,
                              experience: profile.experience.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          aria-label={`Remove role ${idx + 1}`}
                          className="text-xs text-slate-500 hover:text-red-600 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor={`exp-role-${idx}`}
                          className="block text-xs font-medium text-slate-600 mb-1"
                        >
                          Job Title
                        </label>
                        <input
                          id={`exp-role-${idx}`}
                          name={`exp_role_${idx}`}
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            updateExperience(idx, "role", e.target.value)
                          }
                          placeholder="Junior Developer"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`exp-company-${idx}`}
                          className="block text-xs font-medium text-slate-600 mb-1"
                        >
                          Company
                        </label>
                        <input
                          id={`exp-company-${idx}`}
                          name={`exp_company_${idx}`}
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            updateExperience(idx, "company", e.target.value)
                          }
                          placeholder="PixelCraft Solutions"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`exp-duration-${idx}`}
                        className="block text-xs font-medium text-slate-600 mb-1"
                      >
                        Duration
                      </label>
                      <input
                        id={`exp-duration-${idx}`}
                        name={`exp_duration_${idx}`}
                        type="text"
                        value={exp.duration}
                        onChange={(e) =>
                          updateExperience(idx, "duration", e.target.value)
                        }
                        placeholder="Jan 2024 - Present"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`exp-details-${idx}`}
                        className="block text-xs font-medium text-slate-600 mb-1"
                      >
                        What You Did
                      </label>
                      <textarea
                        id={`exp-details-${idx}`}
                        name={`exp_details_${idx}`}
                        rows={2}
                        value={exp.details}
                        onChange={(e) =>
                          updateExperience(idx, "details", e.target.value)
                        }
                        placeholder="Built backend endpoints using Python and Flask..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </fieldset>

              {/* Education */}
              <fieldset className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
                    <GraduationCap
                      className="w-4 h-4 text-indigo-600"
                      aria-hidden="true"
                    />
                    Education
                  </legend>
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        education: [
                          ...profile.education,
                          { degree: "", institution: "", year: "" },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add Education
                  </button>
                </div>

                {profile.education.map((edu, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`edu-degree-${idx}`}
                          className="block text-xs font-medium text-slate-600 mb-1"
                        >
                          Degree
                        </label>
                        <input
                          id={`edu-degree-${idx}`}
                          name={`edu_degree_${idx}`}
                          type="text"
                          value={edu.degree}
                          onChange={(e) =>
                            updateEducation(idx, "degree", e.target.value)
                          }
                          placeholder="B.S. in Computer Science"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`edu-year-${idx}`}
                          className="block text-xs font-medium text-slate-600 mb-1"
                        >
                          Year
                        </label>
                        <input
                          id={`edu-year-${idx}`}
                          name={`edu_year_${idx}`}
                          type="text"
                          value={edu.year}
                          onChange={(e) =>
                            updateEducation(idx, "year", e.target.value)
                          }
                          placeholder="2024"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                        />
                      </div>
                    </div>

                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <label
                          htmlFor={`edu-inst-${idx}`}
                          className="block text-xs font-medium text-slate-600 mb-1"
                        >
                          Institution
                        </label>
                        <input
                          id={`edu-inst-${idx}`}
                          name={`edu_institution_${idx}`}
                          type="text"
                          value={edu.institution}
                          onChange={(e) =>
                            updateEducation(idx, "institution", e.target.value)
                          }
                          placeholder="University Name"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                        />
                      </div>
                      {profile.education.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProfile({
                              ...profile,
                              education: profile.education.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          aria-label={`Remove education ${idx + 1}`}
                          className="p-2.5 text-slate-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </fieldset>

              {/* Job Advertisement */}
              <div>
                <label
                  htmlFor="job_ad"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Job Advertisement <span aria-hidden="true">*</span>
                </label>
                <p id="job-ad-help" className="text-xs text-slate-500 mb-2">
                  Paste the full job description (minimum 20 characters).
                </p>
                <textarea
                  id="job_ad"
                  name="job_ad"
                  required
                  minLength={20}
                  rows={6}
                  aria-describedby="job-ad-help"
                  value={jobAd}
                  onChange={(e) => setJobAd(e.target.value)}
                  placeholder="Paste the job title, responsibilities, and requirements here..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm text-slate-900"
                />
              </div>

              {/* Tone Selector as Pill Buttons */}
              <fieldset>
                <legend className="text-sm font-semibold text-slate-700 mb-2.5">
                  Writing Tone
                </legend>
                <div className="flex flex-wrap gap-2.5">
                  {TONES.map((option) => (
                    <label
                      key={option}
                      className={`inline-flex items-center justify-center rounded-full border px-5 py-2.5 text-sm font-semibold cursor-pointer transition-all min-h-[42px] ${
                        tone === option
                          ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                          : "border-slate-300 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="tone"
                        value={option}
                        checked={tone === option}
                        onChange={() => setTone(option)}
                        className="sr-only"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isGenerating}
                className={`w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-75 disabled:hover:translate-y-0 text-white font-semibold text-base px-5 py-3.5 shadow-sm hover:shadow-md transition-all duration-200 min-h-[52px] ${
                  isGenerating ? "animate-pulse" : ""
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2
                      className="w-5 h-5 animate-spin"
                      aria-hidden="true"
                    />
                    Tailoring Resume &amp; Cover Letter...
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5" aria-hidden="true" />
                    Generate Resume &amp; Cover Letter
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Right Column: Preview, Templates & Evaluation */}
          <section
            aria-label="Generated Document Preview"
            className="lg:col-span-7 space-y-5"
          >
            {!result ? (
              <div className="no-print bg-white border border-slate-200/90 rounded-2xl shadow-sm p-8 sm:p-10 space-y-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {TEMPLATE_REGISTRY.length} Instant Templates Ready
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 mt-3">
                      Preview Your Tailored Application
                    </h2>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      Pick a template and accent colour below. Once generated,
                      your real resume renders in that exact layout.
                    </p>
                  </div>

                  {/* 7 Round Accent Colour Dots */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Accent Colour
                    </p>
                    <div className="flex items-center gap-2" role="group" aria-label="Resume Accent Colour">
                      {ACCENT_COLORS.map((color) => (
                        <button
                          key={color.hex}
                          type="button"
                          onClick={() => handleSelectAccentColor(color.hex)}
                          title={color.name}
                          aria-label={`Select ${color.name} accent colour`}
                          aria-pressed={accentColor === color.hex}
                          style={{ backgroundColor: color.hex }}
                          className={`w-6 h-6 rounded-full transition-transform ${
                            accentColor === color.hex
                              ? "ring-2 ring-offset-2 ring-slate-900 scale-110"
                              : "hover:scale-110"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {TEMPLATE_REGISTRY.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setTemplateId(entry.id)}
                      className={`text-left rounded-xl border p-3.5 transition-all hover:shadow-sm flex flex-col ${
                        templateId === entry.id
                          ? "border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600/20"
                          : "border-slate-200 bg-slate-50/50 hover:border-indigo-300"
                      }`}
                    >
                      <TemplateThumbnail
                        entry={entry}
                        accentColor={accentColor}
                      />
                      <p className="text-sm font-bold text-slate-900 mt-3">
                        {entry.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {entry.shortDescription}
                      </p>
                      {entry.atsNote && (
                        <p className="text-[11px] text-amber-700 mt-1.5">
                          {entry.atsNote}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Evaluation & Provider Summary Card */}
                <div
                  aria-live="polite"
                  className="no-print bg-white border border-slate-200/90 rounded-2xl shadow-sm p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <MatchScoreRing
                        score={result.evaluation.keyword_match.score_percent}
                      />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                          Target Application
                        </p>
                        <h2 className="text-base font-bold text-slate-900 mt-0.5">
                          {result.analysis.target_role} —{" "}
                          {result.analysis.company_name}
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          {result.evaluation.keyword_match.matched_count} of{" "}
                          {result.evaluation.keyword_match.total_keywords}{" "}
                          keywords matched
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                      {activeTab === "resume"
                        ? result.metadata.resume_provider
                        : result.metadata.cover_letter_provider}
                    </span>
                  </div>

                  {/* Matched & Missing Keywords */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2">
                        Matched Keywords
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {result.evaluation.keyword_match.matched_keywords.map(
                          (kw, i) => (
                            <span
                              key={i}
                              className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200"
                            >
                              {kw}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                        Missing From Profile
                      </p>
                      {result.evaluation.keyword_match.missing_keywords
                        .length === 0 ? (
                        <p className="text-xs text-slate-500">
                          All extracted keywords covered.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {result.evaluation.keyword_match.missing_keywords.map(
                            (kw, i) => (
                              <span
                                key={i}
                                className="text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200"
                              >
                                {kw}
                              </span>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Controls Bar: Tabs, Template Picker / Tone Retry, Copy & PDF */}
                <div className="no-print bg-white border border-slate-200/90 rounded-2xl shadow-sm p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="Document View"
                      className="inline-flex rounded-xl bg-slate-100 p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "resume"}
                        onClick={() => setActiveTab("resume")}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                          activeTab === "resume"
                            ? "bg-white text-indigo-700 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <FileText className="w-4 h-4" aria-hidden="true" />
                        Resume
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "cover_letter"}
                        onClick={() => setActiveTab("cover_letter")}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                          activeTab === "cover_letter"
                            ? "bg-white text-indigo-700 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Mail className="w-4 h-4" aria-hidden="true" />
                        Cover Letter
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 min-h-[40px]"
                      >
                        {copied ? (
                          <>
                            <Check
                              className="w-4 h-4 text-emerald-600"
                              aria-hidden="true"
                            />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" aria-hidden="true" />
                            Copy Text
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors min-h-[40px]"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        Download PDF
                      </button>
                    </div>
                  </div>

                  {/* Shared 7-Dot Accent Colour Picker (works for Resume & Cover Letter) */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Accent Colour
                    </p>
                    <div
                      className="flex items-center gap-2"
                      role="group"
                      aria-label="Document Accent Colour"
                    >
                      {ACCENT_COLORS.map((color) => (
                        <button
                          key={color.hex}
                          type="button"
                          onClick={() => handleSelectAccentColor(color.hex)}
                          title={color.name}
                          aria-label={`Select ${color.name} accent colour`}
                          aria-pressed={accentColor === color.hex}
                          style={{ backgroundColor: color.hex }}
                          className={`w-5 h-5 rounded-full transition-transform ${
                            accentColor === color.hex
                              ? "ring-2 ring-offset-2 ring-slate-900 scale-110"
                              : "hover:scale-110"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Template Selector (Resume) OR Tone Regenerator (Cover Letter) */}
                  {activeTab === "resume" ? (
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Choose Resume Template (Instant Switch)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {TEMPLATE_REGISTRY.map((entry) => (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => setTemplateId(entry.id)}
                            className={`text-left rounded-xl border px-3.5 py-2.5 transition-all flex flex-col ${
                              templateId === entry.id
                                ? "border-indigo-600 bg-indigo-50 text-indigo-950 shadow-xs"
                                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50"
                            }`}
                          >
                            <TemplateThumbnail
                              entry={entry}
                              resume={result.resume}
                              accentColor={accentColor}
                            />
                            <p className="text-sm font-bold mt-2.5">
                              {entry.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {entry.shortDescription}
                            </p>
                            {entry.atsNote && (
                              <p className="text-[11px] text-amber-700 mt-1">
                                {entry.atsNote}
                              </p>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-sm text-slate-600">
                        Word count:{" "}
                        <strong className="text-slate-900">
                          {result.evaluation.cover_letter_check.word_count}
                        </strong>{" "}
                        | Tone:{" "}
                        <strong className="text-slate-900">
                          {result.metadata.tone}
                        </strong>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500 mr-1">
                          Try another tone:
                        </span>
                        {TONES.map((t) => (
                          <button
                            key={t}
                            type="button"
                            disabled={isRegeneratingLetter}
                            onClick={() => handleRegenerateCoverLetter(t)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
                              result.metadata.tone === t
                                ? "border-indigo-600 bg-indigo-600 text-white"
                                : "border-slate-300 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
                            }`}
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${
                                isRegeneratingLetter ? "animate-spin" : ""
                              }`}
                              aria-hidden="true"
                            />
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Printable Document Preview */}
                <div className="print-area">
                  {activeTab === "resume" ? (
                    <ResumeTemplates
                      resume={result.resume}
                      templateId={templateId}
                      accentColor={accentColor}
                    />
                  ) : (
                    <CoverLetterView
                      coverLetter={result.cover_letter}
                      candidateName={result.resume.full_name}
                      accentColor={accentColor}
                    />
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="no-print bg-white/80 border-t border-slate-200/80 mt-14">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-600">
          <p className="font-semibold text-slate-800">
            Developed by Tuhid Khan
          </p>
          <nav aria-label="Developer Links" className="flex items-center gap-6">
            <a
              href="https://www.linkedin.com/in/tuhid-khan/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-700 hover:text-indigo-600 underline underline-offset-4 transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/TuhidKhan"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-700 hover:text-indigo-600 underline underline-offset-4 transition-colors"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
