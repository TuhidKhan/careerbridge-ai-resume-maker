export type ToneOption = "Formal" | "Friendly" | "Confident";

export type TemplateId = string;

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  duration: string;
  details: string;
}

export interface CandidateProfile {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: string[];
}

export interface ResumeExperience {
  role: string;
  company: string;
  duration: string;
  bullets: string[];
}

export interface ResumeData {
  full_name: string;
  headline: string;
  contact: {
    email: string;
    phone: string;
    location: string;
    linkedin: string;
  };
  summary: string;
  skills: string[];
  experience: ResumeExperience[];
  education: EducationItem[];
}

export interface CoverLetterData {
  subject_line: string;
  greeting: string;
  paragraphs: string[];
  sign_off: string;
  signature: string;
  full_text: string;
}

export interface KeywordMatchReport {
  score_percent: number;
  matched_count: number;
  total_keywords: number;
  matched_keywords: string[];
  missing_keywords: string[];
}

export interface CoverLetterCheckReport {
  word_count: number;
  length_ok: boolean;
  has_greeting: boolean;
  has_sign_off: boolean;
  mentions_company: boolean;
  mentions_role: boolean;
  passed: boolean;
}

export interface ApplicationResponse {
  analysis: {
    target_role: string;
    company_name: string;
    extracted_keywords: string[];
    tailoring_strategy: string;
  };
  resume: ResumeData;
  cover_letter: CoverLetterData;
  evaluation: {
    keyword_match: KeywordMatchReport;
    cover_letter_check: CoverLetterCheckReport;
  };
  metadata: {
    tone: ToneOption;
    resume_provider: string;
    resume_fallback_used: boolean;
    cover_letter_provider: string;
    cover_letter_fallback_used: boolean;
  };
}

export const SAMPLE_PROFILE: CandidateProfile = {
  full_name: "Sara Ahmed",
  email: "sara.ahmed@example.com",
  phone: "+92 300 1234567",
  location: "Lahore, Pakistan",
  linkedin: "linkedin.com/in/sara-ahmed-dev",
  education: [
    {
      degree: "B.S. in Computer Science",
      institution: "FAST NUCES",
      year: "2024",
    },
  ],
  experience: [
    {
      role: "Junior Software Developer",
      company: "PixelCraft Solutions",
      duration: "Jan 2024 - Present",
      details:
        "Built backend endpoints using Python and Flask. Connected apps to PostgreSQL databases. Wrote unit tests and helped deploy updates using Git and Docker.",
    },
    {
      role: "Software Engineering Intern",
      company: "CloudNine Tech",
      duration: "Jun 2023 - Aug 2023",
      details:
        "Fixed bugs in Python automation scripts, cleaned CSV datasets using Pandas, and documented internal APIs.",
    },
  ],
  skills: [
    "Python",
    "Flask",
    "FastAPI",
    "PostgreSQL",
    "SQL",
    "Git",
    "Docker",
    "REST APIs",
    "Pandas",
    "HTML/CSS",
  ],
};

export const SAMPLE_JOB_AD = `Job Title: Backend Python Developer
Company: FinFlow Technologies
Location: Remote / Hybrid

About the Role:
We are looking for a motivated Backend Python Developer to join our core platform team. You will design, build, and maintain scalable RESTful APIs that power our financial dashboard.

Responsibilities:
- Design and develop clean, well-tested REST APIs using FastAPI or Flask.
- Write efficient SQL queries and manage PostgreSQL databases.
- Containerize services using Docker and collaborate with the team via Git.
- Write unit tests and troubleshoot backend performance issues.

Requirements:
- 1+ years of experience with Python backend development.
- Hands-on experience with FastAPI or Flask and relational databases (PostgreSQL).
- Familiarity with Docker, Git, and API documentation.
- Strong problem-solving and communication skills.`;
