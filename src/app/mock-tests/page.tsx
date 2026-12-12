import Link from "next/link";
import { Play, ShieldAlert, Timer } from "lucide-react";
import { getActiveUser } from "@/lib/user";
import { db } from "@/lib/db";
import { Quiz } from "@/components/quiz";
import { pickQuestions } from "@/services/quiz";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    subject?: string;
    n?: string;
    min?: string;
    start?: string;
  }>;
}) {
  const { subject, n, min, start } = await searchParams;
  if (!start) {
    const subjects = await db.subject.findMany({
      orderBy: { name: "asc" },
      where: { topics: { some: { questions: { some: { published: true } } } } },
      select: { name: true, slug: true },
    });

    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Mock Test
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Configure a timed exam with automatic submission and negative marking.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={subject ? `/practice?subject=${subject}` : "/practice"}
              className="btn-secondary"
            >
              Untimed Practice
            </Link>
            <Link href="/subjects" className="btn-secondary">
              Subjects
            </Link>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Sprint", q: 10, m: 10, desc: "Quick warm-up" },
            { label: "Standard", q: 25, m: 30, desc: "Balanced round" },
            { label: "Full Exam", q: 50, m: 60, desc: "Deep endurance" },
          ].map((preset) => (
            <Link
              key={preset.label}
              href={`/mock-tests?start=1&n=${preset.q}&min=${preset.m}${subject ? `&subject=${subject}` : ""}`}
              className="card-interactive p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{preset.label}</span>
                <Timer size={16} aria-hidden="true" className="text-indigo-500" />
              </div>
              <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                {preset.q} Qs · {preset.m} min
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {preset.desc}
              </p>
            </Link>
          ))}
        </div>

        <form className="card space-y-5">
          <h2 className="text-lg font-semibold">Custom Test Setup</h2>
          <input type="hidden" name="start" value="1" />

          <div className="space-y-1.5">
            <label htmlFor="mock-subject" className="block text-sm font-medium">
              Subject
            </label>
            <select
              id="mock-subject"
              name="subject"
              defaultValue={subject ?? ""}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">All Subjects (Mixed)</option>
              {subjects.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="mock-questions" className="block text-sm font-medium">
                Questions (1–100)
              </label>
              <input
                id="mock-questions"
                name="n"
                type="number"
                defaultValue={10}
                min={1}
                max={100}
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="mock-minutes" className="block text-sm font-medium">
                Duration in minutes (1–180)
              </label>
              <input
                id="mock-minutes"
                name="min"
                type="number"
                defaultValue={10}
                min={1}
                max={180}
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <p className="flex items-center gap-2 rounded-xl bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-300">
            <ShieldAlert size={16} aria-hidden="true" className="shrink-0" />
            Correct answers earn +1 mark and +10 XP. Wrong answers deduct 0.25 marks in timed tests.
          </p>

          <button className="btn w-full sm:w-auto">
            <Play size={16} aria-hidden="true" />
            Start Mock Test
          </button>
        </form>
      </div>
    );
  }

  const { id: userId } = await getActiveUser();
  const questions = await pickQuestions(
    subject || undefined,
    undefined,
    Math.min(100, Number(n) || 10),
  );
  if (!questions.length) {
    return (
      <div className="card space-y-3 text-center">
        <p className="font-semibold">No questions available for this subject yet.</p>
        <Link href="/mock-tests" className="btn-secondary">
          Back to Mock Test Setup
        </Link>
      </div>
    );
  }
  const durationMin = Math.max(1, Math.min(180, Number(min) || 10));
  const attempt = await db.testAttempt.create({
    data: {
      user: { connect: { id: userId } },
      test: {
        create: {
          title: `Mock test: ${subject || "mixed"}`,
          durationMin,
          questions: { connect: questions.map((q) => ({ id: q.id })) },
        },
      },
    },
  });
  return (
    <Quiz
      key={attempt.id}
      questions={questions}
      attemptId={attempt.id}
      seconds={durationMin * 60}
    />
  );
}
