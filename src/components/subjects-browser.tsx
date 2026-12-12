"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Target, Timer } from "lucide-react";

type SubjectItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  total: number;
  easy: number;
  medium: number;
  hard: number;
  attempted: number;
  correct: number;
};

export function SubjectsBrowser({ items }: { items: SubjectItem[] }) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "ready" | "practiced">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((s) => {
      if (tab === "ready" && s.total === 0) return false;
      if (tab === "practiced" && s.attempted === 0) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [items, query, tab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Subjects
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search across {items.length} CS and software engineering subjects.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <label htmlFor="subject-search" className="visually-hidden">
              Search subjects
            </label>
            <input
              id="subject-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subjects..."
              className="min-h-10 w-64 rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            {(
              [
                ["all", "All"],
                ["ready", "Has Questions"],
                ["practiced", "Practiced"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={tab === key}
                onClick={() => setTab(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  tab === key
                    ? "bg-indigo-600 text-white dark:bg-indigo-500"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => {
          const pct = s.attempted
            ? Math.round((s.correct / s.attempted) * 100)
            : 0;
          return (
            <article key={s.id} className="card-interactive flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold">{s.name}</h2>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {s.total} Qs
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {s.description}
                </p>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded-lg bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                    Easy {s.easy}
                  </span>
                  <span className="rounded-lg bg-amber-500/10 px-2 py-0.5 font-medium text-amber-700 dark:text-amber-300">
                    Medium {s.medium}
                  </span>
                  <span className="rounded-lg bg-rose-500/10 px-2 py-0.5 font-medium text-rose-700 dark:text-rose-300">
                    Hard {s.hard}
                  </span>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Accuracy</span>
                    <span>
                      {s.correct}/{s.attempted} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/practice?subject=${s.slug}`}
                    className="btn flex-1 px-3 py-2 text-xs"
                  >
                    <Target size={14} aria-hidden="true" />
                    Practice
                  </Link>
                  <Link
                    href={`/mock-tests?subject=${s.slug}`}
                    className="btn-secondary flex-1 px-3 py-2 text-xs"
                  >
                    <Timer size={14} aria-hidden="true" />
                    Mock Test
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!filtered.length && (
        <div className="card text-center text-sm text-slate-500 dark:text-slate-400">
          No subjects match your current search or filter.
        </div>
      )}
    </div>
  );
}
