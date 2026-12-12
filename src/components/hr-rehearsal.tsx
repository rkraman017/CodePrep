"use client";
import { useEffect, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

const prompts = [
  {
    q: "Tell me about yourself.",
    tip: "Keep it to 60–90 seconds: current role/education, 1–2 concrete projects or achievements, and why this team fits next.",
  },
  {
    q: "Describe a project you are proud of.",
    tip: "Use STAR: Situation, Task, Action (your specific architecture/code choices), and measurable Result.",
  },
  {
    q: "Tell me about a time you handled a disagreement.",
    tip: "Focus on listening first, aligning on user/system trade-offs with data, and keeping the relationship constructive.",
  },
  {
    q: "Why do you want this role?",
    tip: "Connect the company's product/engineering challenges to skills you've already proven and want to grow.",
  },
] as const;

export function HrRehearsal() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("hr-rehearsed");
      if (saved) setDone(JSON.parse(saved));
    } catch {}
  }, []);

  const toggleDone = (q: string) => {
    setDone((prev) => {
      const next = { ...prev, [q]: !prev[q] };
      try {
        localStorage.setItem("hr-rehearsed", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const completed = prompts.filter((p) => done[p.q]).length;

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">HR Questions to Rehearse</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click a prompt for structure tips and mark it once you have practiced out loud.
          </p>
        </div>
        <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          {completed}/{prompts.length} rehearsed
        </span>
      </div>

      <div className="space-y-2.5">
        {prompts.map((item, idx) => {
          const isOpen = openIdx === idx;
          const isDone = !!done[item.q];
          return (
            <div
              key={item.q}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="flex items-center justify-between gap-2 p-3.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex flex-1 items-center justify-between gap-2 text-left text-sm font-semibold"
                >
                  <span className={isDone ? "line-through opacity-70" : ""}>
                    {item.q}
                  </span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`shrink-0 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => toggleDone(item.q)}
                  aria-pressed={isDone}
                  aria-label={`Mark "${item.q}" as rehearsed`}
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                    isDone
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-slate-300 bg-white text-slate-400 hover:border-indigo-400 dark:border-slate-600 dark:bg-slate-900"
                  }`}
                >
                  <Check size={15} aria-hidden="true" />
                </button>
              </div>
              {isOpen && (
                <p className="border-t border-slate-200/70 px-3.5 py-3 text-sm leading-relaxed text-slate-600 dark:border-slate-700/70 dark:text-slate-300">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    Tip:
                  </span>{" "}
                  {item.tip}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
