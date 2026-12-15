import React from "react";
import { ResumeData, TemplateId } from "@/lib/types";

export interface ResumeTemplateProps {
  resume: ResumeData;
  accentColor?: string;
}

export interface TemplateRegistryEntry {
  id: TemplateId;
  name: string;
  shortDescription: string;
  atsNote?: string;
  component: React.ComponentType<ResumeTemplateProps>;
}

export const ACCENT_COLORS: { name: string; hex: string }[] = [
  { name: "Indigo", hex: "#4F46E5" },
  { name: "Navy", hex: "#1E3A8A" },
  { name: "Teal", hex: "#0F766E" },
  { name: "Emerald", hex: "#047857" },
  { name: "Slate", hex: "#334155" },
  { name: "Burgundy", hex: "#9F1239" },
  { name: "Coral", hex: "#C2410C" },
];

export const SAMPLE_PREVIEW_RESUME: ResumeData = {
  full_name: "Sara Ahmed",
  headline: "Backend Python Developer",
  contact: {
    email: "sara.ahmed@example.com",
    phone: "+92 300 1234567",
    location: "Lahore, Pakistan",
    linkedin: "linkedin.com/in/sara-ahmed-dev",
  },
  summary:
    "Backend developer experienced in building REST APIs with Python, FastAPI, and PostgreSQL, containerized with Docker.",
  skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "Git", "REST APIs"],
  experience: [
    {
      role: "Junior Software Developer",
      company: "PixelCraft Solutions",
      duration: "Jan 2024 - Present",
      bullets: [
        "Developed backend REST APIs using Python and Flask.",
        "Managed PostgreSQL queries and wrote unit tests.",
      ],
    },
  ],
  education: [
    {
      degree: "B.S. in Computer Science",
      institution: "FAST NUCES",
      year: "2024",
    },
  ],
};

function formatContactLine(contact: ResumeData["contact"]): string[] {
  return [
    contact?.email,
    contact?.phone,
    contact?.location,
    contact?.linkedin,
  ].filter((item): item is string => Boolean(item && item.trim()));
}

export function resumeToPlainText(resume: ResumeData): string {
  const lines: string[] = [
    resume.full_name,
    resume.headline,
    formatContactLine(resume.contact).join(" | "),
    "",
    "PROFESSIONAL SUMMARY",
    resume.summary,
    "",
    "SKILLS",
    resume.skills.join(", "),
    "",
    "EXPERIENCE",
  ];

  for (const exp of resume.experience) {
    lines.push(`${exp.role} | ${exp.company} (${exp.duration})`);
    for (const bullet of exp.bullets) {
      lines.push(`- ${bullet}`);
    }
    lines.push("");
  }

  lines.push("EDUCATION");
  for (const edu of resume.education) {
    lines.push(`${edu.degree} — ${edu.institution} (${edu.year})`);
  }

  return lines.join("\n");
}

/* -------------------------------------------------------------------------- */
/* Existing Template 1: ATS Classic (Single column, ATS friendly)             */
/* -------------------------------------------------------------------------- */
function ClassicTemplate({ resume }: ResumeTemplateProps) {
  const contacts = formatContactLine(resume.contact);

  return (
    <article className="bg-white text-slate-900 p-8 sm:p-10 leading-relaxed border border-slate-200 rounded-lg shadow-sm font-sans">
      <header
        className="border-b-2 pb-4 mb-6 text-center"
        style={{ borderColor: "var(--resume-accent)" }}
      >
        <h2 className="text-2xl font-bold tracking-tight uppercase text-slate-950">
          {resume.full_name}
        </h2>
        <p
          className="text-sm font-semibold mt-1"
          style={{ color: "var(--resume-accent)" }}
        >
          {resume.headline}
        </p>
        {contacts.length > 0 && (
          <p className="text-xs text-slate-600 mt-2">
            {contacts.join("  |  ")}
          </p>
        )}
      </header>

      <section className="mb-6">
        <h3
          className="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1 mb-2"
          style={{ color: "var(--resume-accent)" }}
        >
          Professional Summary
        </h3>
        <p className="text-sm text-slate-800">{resume.summary}</p>
      </section>

      <section className="mb-6">
        <h3
          className="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1 mb-2"
          style={{ color: "var(--resume-accent)" }}
        >
          Core Skills
        </h3>
        <p className="text-sm text-slate-800">{resume.skills.join(" • ")}</p>
      </section>

      <section className="mb-6">
        <h3
          className="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1 mb-3"
          style={{ color: "var(--resume-accent)" }}
        >
          Experience
        </h3>
        <div className="space-y-4">
          {resume.experience.map((exp, idx) => (
            <div key={idx}>
              <div className="flex flex-wrap justify-between items-baseline gap-2">
                <h4 className="text-sm font-bold text-slate-900">
                  {exp.role}{" "}
                  <span className="font-normal text-slate-700">
                    — {exp.company}
                  </span>
                </h4>
                <span className="text-xs text-slate-500">{exp.duration}</span>
              </div>
              <ul className="list-disc pl-5 mt-1.5 space-y-1 text-sm text-slate-800">
                {exp.bullets.map((bullet, bIdx) => (
                  <li key={bIdx}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3
          className="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1 mb-2"
          style={{ color: "var(--resume-accent)" }}
        >
          Education
        </h3>
        <div className="space-y-1.5">
          {resume.education.map((edu, idx) => (
            <div
              key={idx}
              className="flex flex-wrap justify-between text-sm text-slate-800"
            >
              <span>
                <strong className="text-slate-900">{edu.degree}</strong>,{" "}
                {edu.institution}
              </span>
              <span className="text-xs text-slate-500">{edu.year}</span>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Existing Template 2: Modern Tech (Two-column sidebar using accent color)   */
/* -------------------------------------------------------------------------- */
function ModernTemplate({ resume }: ResumeTemplateProps) {
  const contacts = formatContactLine(resume.contact);

  return (
    <article className="bg-white text-slate-900 border border-slate-200 rounded-lg shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 font-sans">
      <aside
        className="md:col-span-4 text-white p-7 flex flex-col gap-6"
        style={{ backgroundColor: "var(--resume-accent)" }}
      >
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            {resume.full_name}
          </h2>
          <p className="text-xs font-medium text-white/85 mt-1 uppercase tracking-wider">
            {resume.headline}
          </p>
        </div>

        {contacts.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/75 mb-2">
              Contact
            </h3>
            <ul className="space-y-1.5 text-xs text-white/95 break-words">
              {contacts.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white/75 mb-2">
            Technical Skills
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {resume.skills.map((skill, idx) => (
              <span
                key={idx}
                className="text-xs px-2 py-0.5 rounded bg-white/15 text-white border border-white/25"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white/75 mb-2">
            Education
          </h3>
          <div className="space-y-2.5 text-xs">
            {resume.education.map((edu, idx) => (
              <div key={idx}>
                <p className="font-semibold text-white">{edu.degree}</p>
                <p className="text-white/85">{edu.institution}</p>
                <p className="text-white/70">{edu.year}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <div className="md:col-span-8 p-7 sm:p-8 space-y-6">
        <section>
          <h3
            className="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1.5 mb-2.5"
            style={{ color: "var(--resume-accent)" }}
          >
            Profile Summary
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            {resume.summary}
          </p>
        </section>

        <section>
          <h3
            className="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1.5 mb-3"
            style={{ color: "var(--resume-accent)" }}
          >
            Work Experience
          </h3>
          <div className="space-y-5">
            {resume.experience.map((exp, idx) => (
              <div key={idx}>
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {exp.role}
                  </h4>
                  <span
                    className="text-xs font-medium"
                    style={{ color: "var(--resume-accent)" }}
                  >
                    {exp.duration}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-500 mb-1.5">
                  {exp.company}
                </p>
                <ul className="list-disc pl-4 space-y-1 text-sm text-slate-700">
                  {exp.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Existing Template 3: Executive Clean (Accent header banner & left borders) */
/* -------------------------------------------------------------------------- */
function ExecutiveCleanTemplate({ resume }: ResumeTemplateProps) {
  const contacts = formatContactLine(resume.contact);

  return (
    <article className="bg-white text-slate-900 border border-slate-200 rounded-lg shadow-sm overflow-hidden font-sans">
      <header
        className="text-white px-8 py-6"
        style={{ backgroundColor: "var(--resume-accent)" }}
      >
        <h2 className="text-2xl font-bold tracking-tight">
          {resume.full_name}
        </h2>
        <p className="text-sm text-white/90 font-medium mt-1">
          {resume.headline}
        </p>
        {contacts.length > 0 && (
          <p className="text-xs text-white/80 mt-3">
            {contacts.join("  •  ")}
          </p>
        )}
      </header>

      <div className="p-8 space-y-6">
        <section>
          <h3
            className="text-xs font-bold uppercase tracking-widest mb-2"
            style={{ color: "var(--resume-accent)" }}
          >
            Executive Summary
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed">
            {resume.summary}
          </p>
        </section>

        <section>
          <h3
            className="text-xs font-bold uppercase tracking-widest mb-2.5"
            style={{ color: "var(--resume-accent)" }}
          >
            Key Competencies
          </h3>
          <div className="flex flex-wrap gap-2">
            {resume.skills.map((skill, idx) => (
              <span
                key={idx}
                className="text-xs font-medium px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 text-slate-800"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        <section>
          <h3
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: "var(--resume-accent)" }}
          >
            Professional Experience
          </h3>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div
                key={idx}
                className="border-l-2 pl-4 py-0.5"
                style={{ borderColor: "var(--resume-accent)" }}
              >
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {exp.role} —{" "}
                    <span
                      className="font-semibold"
                      style={{ color: "var(--resume-accent)" }}
                    >
                      {exp.company}
                    </span>
                  </h4>
                  <span className="text-xs text-slate-500">{exp.duration}</span>
                </div>
                <ul className="list-disc pl-4 mt-1.5 space-y-1 text-sm text-slate-700">
                  {exp.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3
            className="text-xs font-bold uppercase tracking-widest mb-2"
            style={{ color: "var(--resume-accent)" }}
          >
            Education
          </h3>
          <div className="space-y-1.5">
            {resume.education.map((edu, idx) => (
              <div
                key={idx}
                className="flex flex-wrap justify-between text-sm text-slate-800"
              >
                <span>
                  <strong className="text-slate-900">{edu.degree}</strong> —{" "}
                  {edu.institution}
                </span>
                <span className="text-xs text-slate-500">{edu.year}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* New Template 1: Navy Sidebar (Two-column sidebar, design-heavy)            */
/* -------------------------------------------------------------------------- */
function NavySidebarTemplate({ resume }: ResumeTemplateProps) {
  const contacts = formatContactLine(resume.contact);

  return (
    <article className="bg-white text-slate-900 border border-slate-200 rounded-lg shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 font-sans">
      <aside className="md:col-span-4 bg-slate-50 border-r border-slate-200 flex flex-col">
        <div
          className="h-2 w-full"
          style={{ backgroundColor: "var(--resume-accent)" }}
        />
        <div className="p-7 space-y-6">
          {contacts.length > 0 && (
            <div>
              <h3
                className="text-xs font-bold uppercase tracking-widest mb-2.5"
                style={{ color: "var(--resume-accent)" }}
              >
                Contact
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 break-words">
                {contacts.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3
              className="text-xs font-bold uppercase tracking-widest mb-2.5"
              style={{ color: "var(--resume-accent)" }}
            >
              Skills
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-800">
              {resume.skills.map((skill, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: "var(--resume-accent)" }}
                  />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3
              className="text-xs font-bold uppercase tracking-widest mb-2.5"
              style={{ color: "var(--resume-accent)" }}
            >
              Education
            </h3>
            <div className="space-y-3 text-sm">
              {resume.education.map((edu, idx) => (
                <div key={idx}>
                  <p className="font-bold text-slate-900">{edu.degree}</p>
                  <p className="text-slate-700">{edu.institution}</p>
                  <p className="text-slate-500">{edu.year}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <div className="md:col-span-8 p-8 space-y-6">
        <header
          className="border-b-2 pb-4"
          style={{ borderColor: "var(--resume-accent)" }}
        >
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            {resume.full_name}
          </h2>
          <p
            className="text-sm font-semibold mt-1"
            style={{ color: "var(--resume-accent)" }}
          >
            {resume.headline}
          </p>
        </header>

        <section>
          <h3
            className="text-xs font-bold uppercase tracking-widest mb-2"
            style={{ color: "var(--resume-accent)" }}
          >
            Summary
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed">
            {resume.summary}
          </p>
        </section>

        <section>
          <h3
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: "var(--resume-accent)" }}
          >
            Experience
          </h3>
          <div className="space-y-5">
            {resume.experience.map((exp, idx) => (
              <div key={idx}>
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {exp.role}{" "}
                    <span className="font-normal text-slate-600">
                      — {exp.company}
                    </span>
                  </h4>
                  <span className="text-sm text-slate-500">{exp.duration}</span>
                </div>
                <ul className="list-disc pl-5 mt-2 space-y-1.5 text-sm text-slate-800">
                  {exp.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* New Template 2: Clean Minimal (Single column, ATS friendly, airy)          */
/* -------------------------------------------------------------------------- */
function CleanMinimalTemplate({ resume }: ResumeTemplateProps) {
  const contacts = formatContactLine(resume.contact);

  return (
    <article className="bg-white text-slate-900 p-10 sm:p-12 leading-relaxed border border-slate-200 rounded-lg shadow-sm font-sans space-y-8">
      <header className="space-y-1.5">
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          {resume.full_name}
        </h2>
        <p
          className="text-sm font-semibold"
          style={{ color: "var(--resume-accent)" }}
        >
          {resume.headline}
        </p>
        {contacts.length > 0 && (
          <p className="text-sm text-slate-500 pt-1">
            {contacts.join("  ·  ")}
          </p>
        )}
      </header>

      <section className="space-y-2">
        <h3
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--resume-accent)" }}
        >
          Summary
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed">
          {resume.summary}
        </p>
      </section>

      <section className="space-y-4">
        <h3
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--resume-accent)" }}
        >
          Experience
        </h3>
        <div className="space-y-5">
          {resume.experience.map((exp, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex flex-wrap justify-between items-baseline gap-2">
                <h4 className="text-sm font-bold text-slate-900">
                  {exp.role}{" "}
                  <span className="font-normal text-slate-600">
                    at {exp.company}
                  </span>
                </h4>
                <span className="text-sm text-slate-500">{exp.duration}</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                {exp.bullets.map((bullet, bIdx) => (
                  <li key={bIdx}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h3
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--resume-accent)" }}
        >
          Skills
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed">
          {resume.skills.join(", ")}
        </p>
      </section>

      <section className="space-y-2.5">
        <h3
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--resume-accent)" }}
        >
          Education
        </h3>
        <div className="space-y-1.5">
          {resume.education.map((edu, idx) => (
            <div
              key={idx}
              className="flex flex-wrap justify-between text-sm text-slate-700"
            >
              <span>
                <strong className="font-semibold text-slate-900">
                  {edu.degree}
                </strong>{" "}
                — {edu.institution}
              </span>
              <span className="text-sm text-slate-500">{edu.year}</span>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* New Template 3: Coral Creative (Bold editorial header + split layout)      */
/* -------------------------------------------------------------------------- */
function CoralCreativeTemplate({ resume }: ResumeTemplateProps) {
  const contacts = formatContactLine(resume.contact);

  return (
    <article className="bg-white text-slate-900 border border-slate-200 rounded-lg shadow-sm overflow-hidden font-sans">
      <header
        className="p-8 sm:p-10 border-l-8 border-b border-b-slate-200"
        style={{ borderLeftColor: "var(--resume-accent)" }}
      >
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          {resume.full_name}
        </h2>
        <p
          className="text-sm font-semibold mt-1"
          style={{ color: "var(--resume-accent)" }}
        >
          {resume.headline}
        </p>
        {contacts.length > 0 && (
          <p className="text-sm text-slate-500 mt-3">
            {contacts.join("  •  ")}
          </p>
        )}
      </header>

      <div className="p-8 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-8 space-y-6">
          <section className="space-y-2">
            <h3
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "var(--resume-accent)" }}
            >
              About Me
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {resume.summary}
            </p>
          </section>

          <section className="space-y-4">
            <h3
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "var(--resume-accent)" }}
            >
              Experience
            </h3>
            <div className="space-y-5">
              {resume.experience.map((exp, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex flex-wrap justify-between items-baseline gap-2">
                    <h4 className="text-sm font-bold text-slate-900">
                      {exp.role}{" "}
                      <span
                        className="font-semibold"
                        style={{ color: "var(--resume-accent)" }}
                      >
                        / {exp.company}
                      </span>
                    </h4>
                    <span className="text-sm text-slate-500">
                      {exp.duration}
                    </span>
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                    {exp.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="md:col-span-4 space-y-6">
          <section className="space-y-2.5">
            <h3
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "var(--resume-accent)" }}
            >
              Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {resume.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="text-sm font-medium px-2.5 py-1 rounded-md border bg-white text-slate-800"
                  style={{ borderColor: "var(--resume-accent)" }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-2.5">
            <h3
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "var(--resume-accent)" }}
            >
              Education
            </h3>
            <div className="space-y-3 text-sm">
              {resume.education.map((edu, idx) => (
                <div key={idx}>
                  <p className="font-bold text-slate-900">{edu.degree}</p>
                  <p className="text-slate-700">{edu.institution}</p>
                  <p className="text-slate-500">{edu.year}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Templates Registry: Add new templates here as one single entry!            */
/* -------------------------------------------------------------------------- */
export const TEMPLATE_REGISTRY: TemplateRegistryEntry[] = [
  {
    id: "classic",
    name: "ATS Classic",
    shortDescription: "Single-column, traditional",
    component: ClassicTemplate,
  },
  {
    id: "modern",
    name: "Modern Tech",
    shortDescription: "Two-column sidebar",
    atsNote: "Design-heavy. Use Classic for strict ATS systems.",
    component: ModernTemplate,
  },
  {
    id: "executive",
    name: "Executive Clean",
    shortDescription: "Bold header banner",
    atsNote: "Design-heavy. Use Classic for strict ATS systems.",
    component: ExecutiveCleanTemplate,
  },
  {
    id: "navy_sidebar",
    name: "Navy Sidebar",
    shortDescription: "Structured sidebar with accent stripe",
    atsNote: "Design-heavy. Use Classic for strict ATS systems.",
    component: NavySidebarTemplate,
  },
  {
    id: "clean_minimal",
    name: "Clean Minimal",
    shortDescription: "Airy single-column, ATS friendly",
    component: CleanMinimalTemplate,
  },
  {
    id: "coral_creative",
    name: "Coral Creative",
    shortDescription: "Bold accent edge & two-column split",
    atsNote: "Design-heavy. Use Classic for strict ATS systems.",
    component: CoralCreativeTemplate,
  },
];

export function TemplateThumbnail({
  entry,
  resume,
  accentColor,
}: {
  entry: TemplateRegistryEntry;
  resume?: ResumeData;
  accentColor: string;
}) {
  const Component = entry.component;
  const previewData = resume || SAMPLE_PREVIEW_RESUME;

  return (
    <div
      className="relative w-full h-36 overflow-hidden rounded-lg border border-slate-200 bg-white pointer-events-none select-none"
      style={{ "--resume-accent": accentColor } as React.CSSProperties}
      aria-hidden="true"
    >
      <div
        className="origin-top-left"
        style={{
          width: "760px",
          transform: "scale(0.24)",
        }}
      >
        <Component resume={previewData} accentColor={accentColor} />
      </div>
    </div>
  );
}

export default function ResumeTemplates({
  resume,
  templateId,
  accentColor = "#4F46E5",
}: {
  resume: ResumeData;
  templateId: TemplateId;
  accentColor?: string;
}) {
  const activeEntry =
    TEMPLATE_REGISTRY.find((entry) => entry.id === templateId) ||
    TEMPLATE_REGISTRY[0];
  const TemplateComponent = activeEntry.component;

  return (
    <div style={{ "--resume-accent": accentColor } as React.CSSProperties}>
      <TemplateComponent resume={resume} accentColor={accentColor} />
    </div>
  );
}
