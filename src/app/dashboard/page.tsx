import Link from "next/link";
import { ArrowRight, BookOpen, Target, Timer } from "lucide-react";
import { getActiveUser } from "@/lib/user";
import { getDashboard } from "@/services/dashboard";
import { ActivityChart } from "@/components/activity-chart";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await getActiveUser();
  const { stats, chart, progress, attempts, weakest } = await getDashboard(
    user.id,
  );
  const topWeak = weakest[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track your progress and jump straight into your next practice set.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/practice" className="btn">
            <Target size={16} aria-hidden="true" />
            Quick Practice
          </Link>
          <Link href="/mock-tests" className="btn-secondary">
            <Timer size={16} aria-hidden="true" />
            Mock Test
          </Link>
          <Link href="/subjects" className="btn-secondary">
            <BookOpen size={16} aria-hidden="true" />
            Subjects
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={String(label)} className="card p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {label}
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Last 7 days activity</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Questions answered per day
          </span>
        </div>
        <ActivityChart data={chart} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card space-y-3">
          <h2 className="font-semibold">Subject progress</h2>
          <div className="space-y-3">
            {progress.slice(0, 6).map((p) => {
              const pct = p.attempted
                ? Math.round((p.correct / p.attempted) * 100)
                : 0;
              return (
                <div key={p.subjectId} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{p.subject.name}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {p.correct}/{p.attempted} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {!progress.length && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No practice yet. Start a set to see subject mastery here.
              </p>
            )}
          </div>
        </div>

        <div className="card space-y-3">
          <h2 className="font-semibold">Recent tests</h2>
          <div className="space-y-2.5">
            {attempts.slice(0, 5).map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/70"
              >
                <span className="truncate font-medium">{a.test.title}</span>
                <span className="shrink-0 font-semibold text-indigo-600 dark:text-indigo-400">
                  {a.score}/{a.maxScore}
                </span>
              </div>
            ))}
            {!attempts.length && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No tests taken yet.
              </p>
            )}
          </div>
        </div>

        <div className="card flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="font-semibold">Recommended next</h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {topWeak
                ? `Focus on ${topWeak.subject.name} (${Math.round((topWeak.correct / topWeak.attempted) * 100)}% accuracy so far).`
                : "Start practising to get personalized topic recommendations."}
            </p>
          </div>
          <Link
            href={
              topWeak
                ? `/practice?subject=${topWeak.subject.slug}`
                : "/practice"
            }
            className="btn w-full"
          >
            {topWeak ? `Practice ${topWeak.subject.name}` : "Start Practice"}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
