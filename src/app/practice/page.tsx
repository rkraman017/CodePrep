import Link from "next/link";
import { db } from "@/lib/db";
import { Quiz } from "@/components/quiz";
import { pickQuestions } from "@/services/quiz";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; difficulty?: string; n?: string }>;
}) {
  const { subject, difficulty, n } = await searchParams;
  const size = Math.min(1000, Number(n) || 10);
  const [questions, subjects] = await Promise.all([
    pickQuestions(subject, difficulty, size),
    db.subject.findMany({
      orderBy: { name: "asc" },
      where: { topics: { some: { questions: { some: { published: true } } } } },
      select: { name: true, slug: true },
    }),
  ]);

  const url = (extra: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const nextSubject = "subject" in extra ? extra.subject : subject;
    const nextDiff = "difficulty" in extra ? extra.difficulty : difficulty;
    const nextSize = extra.n ?? String(size);
    if (nextSubject) params.set("subject", nextSubject);
    if (nextDiff) params.set("difficulty", nextDiff);
    params.set("n", nextSize);
    return `/practice?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Practice
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Pick a subject, difficulty, and set size. No timer — learn at your own pace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={subject ? `/mock-tests?subject=${subject}` : "/mock-tests"}
            className="btn-secondary"
          >
            Timed Mock Test
          </Link>
          <Link href="/subjects" className="btn-secondary">
            Subjects
          </Link>
          <Link href="/analytics" className="btn-secondary">
            Analytics
          </Link>
        </div>
      </div>

      <div className="card space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Count:
          </span>
          {[10, 25, 50, 100].map((x) => {
            const active = size === x;
            return (
              <Link
                key={x}
                href={url({ n: String(x) })}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-indigo-600 text-white dark:bg-indigo-500"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {x} Qs
              </Link>
            );
          })}
          <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Difficulty:
          </span>
          {[
            [undefined, "All"],
            ["EASY", "Easy"],
            ["MEDIUM", "Medium"],
            ["HARD", "Hard"],
          ].map(([value, label]) => {
            const active = difficulty === value;
            return (
              <Link
                key={label}
                href={url({ difficulty: value })}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-indigo-600 text-white dark:bg-indigo-500"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Subject:
          </span>
          <Link
            href={url({ subject: undefined })}
            className={`rounded-xl px-3 py-1 text-xs font-medium transition ${
              !subject
                ? "bg-indigo-600 text-white dark:bg-indigo-500"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            All Mixed
          </Link>
          {subjects.map((s) => (
            <Link
              key={s.slug}
              href={url({ subject: s.slug })}
              className={`rounded-xl px-3 py-1 text-xs font-medium transition ${
                subject === s.slug
                  ? "bg-indigo-600 text-white dark:bg-indigo-500"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {s.name}
            </Link>
          ))}
        </div>
      </div>

      {questions.length ? (
        <Quiz key={questions.map((q) => q.id).join()} questions={questions} />
      ) : (
        <div className="card space-y-2 text-center">
          <p className="font-semibold">No questions match this filter yet.</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Try switching to All Mixed or importing more questions in Import Bank.
          </p>
        </div>
      )}
    </div>
  );
}
