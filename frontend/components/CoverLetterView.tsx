import React from "react";
import { CoverLetterData } from "@/lib/types";

interface CoverLetterViewProps {
  coverLetter: CoverLetterData;
  candidateName: string;
  accentColor?: string;
}

export default function CoverLetterView({
  coverLetter,
  candidateName,
  accentColor = "#4F46E5",
}: CoverLetterViewProps) {
  return (
    <article
      style={{ "--resume-accent": accentColor } as React.CSSProperties}
      className="bg-white text-slate-900 p-8 sm:p-10 border border-slate-200 rounded-lg shadow-sm space-y-5 leading-relaxed font-sans"
    >
      <header
        className="border-b-2 pb-4"
        style={{ borderColor: "var(--resume-accent)" }}
      >
        <p
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--resume-accent)" }}
        >
          Subject
        </p>
        <h2
          className="text-base font-bold mt-1"
          style={{ color: "var(--resume-accent)" }}
        >
          {coverLetter.subject_line}
        </h2>
      </header>

      <div className="space-y-4 text-sm text-slate-900">
        <p className="font-medium text-slate-900">{coverLetter.greeting}</p>
        {coverLetter.paragraphs.map((paragraph, idx) => (
          <p key={idx} className="text-slate-900">
            {paragraph}
          </p>
        ))}
      </div>

      <footer className="pt-2 text-sm text-slate-900">
        <p className="text-slate-900">{coverLetter.sign_off}</p>
        <p
          className="font-bold mt-1"
          style={{ color: "var(--resume-accent)" }}
        >
          {coverLetter.signature || candidateName}
        </p>
      </footer>
    </article>
  );
}
