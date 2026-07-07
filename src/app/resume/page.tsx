import type { Metadata } from "next";
import { Lightbulb } from "lucide-react";
import { ResumeForm } from "@/components/resume-form";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Resume Review",
  description:
    "Submit your resume for a free, personal review by SBIC e-board members.",
};

const TIPS = [
  "One page. Recruiters spend ~7 seconds on the first pass.",
  "Lead bullets with impact: “Cut load time 40%” beats “Worked on performance.”",
  "Projects count as experience — link the repo or live demo.",
  "Match keywords to the job family you're targeting; ATS filters are real.",
  "Skip the objective statement. Use that space for a strong skills section.",
] as const;

export default function ResumePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <header className="mb-10 max-w-2xl">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          Get your resume <span className="text-gradient-brand">reviewed</span>
        </h1>
        <p className="mt-3 text-muted">
          Upload your resume and a member of our e-board will personally review
          it and email you feedback — usually within a week. It&apos;s free,
          and it&apos;s a real human on the other end.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <Card className="p-8">
          <ResumeForm />
        </Card>

        <aside aria-labelledby="tips-heading" className="lg:pt-2">
          <h2
            id="tips-heading"
            className="flex items-center gap-2 font-display text-lg font-bold"
          >
            <Lightbulb
              aria-hidden
              className="size-5 text-brand-600 dark:text-brand-400"
            />
            While you&apos;re here — quick tips
          </h2>
          <ul className="mt-4 space-y-3">
            {TIPS.map((tip) => (
              <li
                key={tip}
                className="rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-muted"
              >
                {tip}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
