import Link from "next/link";
import { Target } from "lucide-react";
import { getActiveUser } from "@/lib/user";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { id: userId } = await getActiveUser();
  const answers = await db.userAnswer.findMany({
    where: { userId },
    include: { question: { include: { topic: { include: { subject: true } } } } },
  });

  const group = (
    key: (a: (typeof answers)[number]) => string,
    slugOf?: (a: (typeof answers)[number]) => string,
  ) => {
    const m = new Map<string, { c: number; t: number; slug?: string }>();
    for (const a of answers) {
      const k = key(a);
      const v = m.get(k) ?? { c: 0, t: 0, slug: slugOf?.(a) };
      m.set(k, { c: v.c + Number(a.isCorrect), t: v.t + 1, slug: v.slug });
    }
    return [...m]
      .map(([name, { c, t, slug }]) => ({
        name,
        correct: c,
        total: t,
        slug,
        pct: Math.round((c / t) * 100),
      }))
      .sort((a, b) => a.pct - b.pct);
  };

  const sections = [
    {
      title: "Difficulty Accuracy",
      rows: group((a) => a.question.difficulty),
    },
    {
      title: "Topics (Weakest First)",
      rows: group(
        (a) => a.question.topic.name,
        (a) => a.question.topic.subject.slug,
      ),
    },
  ];

  const totalCorrect = answers.filter((a) => a.isCorrect).length;
  const overallPct = answers.length
    ? Math.round((totalCorrect / answers.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Identify weak topics and track accuracy across difficulties.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {answers.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold dark:border-slate-800 dark:bg-slate-900">
              Overall Accuracy:{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                {overallPct}% ({totalCorrect}/{answers.length})
              </span>
            </div>
          )}
          <Link href="/practice" className="btn-secondary">
            Practice
          </Link>
          <Link href="/mock-tests" className="btn-secondary">
            Mock Tests
          </Link>
        </div>
      </div>

      {!answers.length ? (
        <div className="card space-y-4 text-center">
          <p className="font-semibold">No answers recorded yet</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Complete a practice set or mock test to unlock topic-by-topic insights.
          </p>
          <div>
            <Link href="/practice" className="btn">
              <Target size={16} aria-hidden="true" />
              Start Practice
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sections.map(({ title, rows }) => (
            <section key={title} className="card space-y-4">
              <h2 className="font-semibold">{title}</h2>
              <div className="space-y-3.5">
                {rows.map((r) => {
                  const barColor =
                    r.pct >= 75
                      ? "bg-emerald-500"
                      : r.pct >= 50
                        ? "bg-amber-500"
                        : "bg-rose-500";
                  return (
                    <div key={r.name} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium">{r.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {r.correct}/{r.total} ({r.pct}%)
                          </span>
                          {r.slug && r.pct < 75 && (
                            <Link
                              href={`/practice?subject=${r.slug}`}
                              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                              Practice
                            </Link>
                          )}
                        </div>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
                          style={{ width: `${r.pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
