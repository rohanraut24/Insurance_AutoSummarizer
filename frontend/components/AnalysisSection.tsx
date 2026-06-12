import { AlertTriangle, CheckCircle2, Clock3, FileText, ShieldCheck, Sparkles } from "lucide-react";
import type { PolicyAnalysis } from "@/lib/api";

const sections = [
  {
    key: "key_coverages",
    title: "Key Coverages",
    icon: ShieldCheck,
    accent: "text-ocean",
  },
  {
    key: "exclusions",
    title: "Exclusions",
    icon: FileText,
    accent: "text-slate-700",
  },
  {
    key: "waiting_periods",
    title: "Waiting Periods",
    icon: Clock3,
    accent: "text-amber",
  },
  {
    key: "claim_process",
    title: "Claim Process",
    icon: CheckCircle2,
    accent: "text-ocean",
  },
  {
    key: "risk_alerts",
    title: "Risk Alerts",
    icon: AlertTriangle,
    accent: "text-amber",
  },
] as const;

type ListKey = Exclude<keyof PolicyAnalysis, "executive_summary" | "simple_english_explanation">;

export function AnalysisSection({ analysis }: { analysis: PolicyAnalysis }) {
  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ocean">
          <Sparkles className="h-4 w-4" />
          Executive Summary
        </div>
        <p className="text-base leading-7 text-slate-700">{analysis.executive_summary}</p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          const items = analysis[section.key as ListKey];
          return (
            <section key={section.key} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100">
                  <Icon className={`h-5 w-5 ${section.accent}`} />
                </div>
                <h2 className="text-lg font-semibold text-ink">{section.title}</h2>
              </div>
              <ul className="space-y-3">
                {items.map((item, index) => (
                  <li key={`${section.key}-${index}`} className="flex gap-3 text-sm leading-6 text-slate-700">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="rounded-lg border border-ocean/20 bg-mint/70 p-5">
        <h2 className="mb-2 text-lg font-semibold text-ink">Simple-English Explanation</h2>
        <p className="text-sm leading-6 text-slate-700">{analysis.simple_english_explanation}</p>
      </section>
    </div>
  );
}

