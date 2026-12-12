import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Code2,
  LayoutDashboard,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Upload,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { db } from "@/lib/db";
import { getActiveUser } from "@/lib/user";
import { getDashboard } from "@/services/dashboard";

export const dynamic = "force-dynamic";

const sections = [
  {
    href: "/dashboard",
    icon: LayoutDashboard,
    title: "Dashboard",
    text: "Daily activity chart, study streak, recent tests, and smart recommendations.",
  },
  {
    href: "/subjects",
    icon: BookOpen,
    title: "36 Core CS Subjects",
    text: "Search subjects, check question counts by difficulty, and track mastery.",
  },
  {
    href: "/practice",
    icon: Target,
    title: "Topic Practice",
    text: "Interactive MCQs with keyboard shortcuts, progress bar, and explanations.",
  },
  {
    href: "/mock-tests",
    icon: Timer,
    title: "Timed Mock Tests",
    text: "Exam mode with live timer, review palette, and negative marking.",
  },
  {
    href: "/interview",
    icon: Briefcase,
    title: "Interview Tracks & HR",
    text: "Role-based tracks (Java, Python, DSA, System Design) plus HR rehearsal.",
  },
  {
    href: "/analytics",
    icon: BarChart3,
    title: "Weak-Topic Analytics",
    text: "Pinpoint low-accuracy topics and jump straight back into targeted practice.",
  },
  {
    href: "/leaderboard",
    icon: Trophy,
    title: "Leaderboard & XP",
    text: "Earn +10 XP for every right answer and track your rank.",
  },
  {
    href: "/admin",
    icon: Upload,
    title: "Import Question Bank",
    text: "Upload JSON question sets anytime to expand your local SQLite bank.",
  },
] as const;

const quickTracks = [
  { name: "DSA", slug: "dsa" },
  { name: "Java", slug: "java-programming" },
  { name: "Python", slug: "python-programming" },
  { name: "Frontend", slug: "javascript" },
  { name: "Backend", slug: "rest-apis" },
  { name: "Database", slug: "dbms" },
  { name: "System Design", slug: "system-design" },
] as const;

export default async function Home() {
  const user = await getActiveUser();
  const [{ stats }, featuredSubjects, leaderboard] = await Promise.all([
    getDashboard(user.id),
    db.subject.findMany({
      take: 6,
      orderBy: { name: "asc" },
      where: { topics: { some: { questions: { some: { published: true } } } } },
      include: {
        topics: {
          include: {
            questions: { where: { published: true }, select: { id: true } },
          },
        },
      },
    }),
    db.leaderboard.findMany({
      orderBy: { xp: "desc" },
      take: 3,
      include: { user: { select: { name: true } } },
    }),
  ]);

  const highlightStats = [stats[0], stats[1], stats[4], stats[6]];

  return (
    <AppShell>
      <div className="space-y-10">
        <section className="card space-y-6 bg-gradient-to-br from-white via-white to-indigo-50/70 p-6 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
              <Sparkles size={14} aria-hidden="true" />
              All sections connected · Local SQLite DB active
            </span>
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Go to full Dashboard →
            </Link>
          </div>

          <div className="space-y-3">
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
              Crack your next{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                technical interview
              </span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
              Move smoothly between Practice, Timed Mock Tests, Subjects,
              Interview Tracks, Analytics, and Leaderboard — all connected in
              one workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/practice" className="btn">
              <Target size={16} aria-hidden="true" />
              Start Practicing Now
            </Link>
            <Link href="/mock-tests" className="btn-secondary">
              <Timer size={16} aria-hidden="true" />
              Take a Mock Test
            </Link>
            <Link href="/interview" className="btn-secondary">
              <Briefcase size={16} aria-hidden="true" />
              Interview Prep
            </Link>
            <Link href="/subjects" className="btn-secondary">
              <BookOpen size={16} aria-hidden="true" />
              Browse Subjects
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-5 dark:border-slate-800 sm:grid-cols-4">
            {highlightStats.map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl bg-white/80 p-3 dark:bg-slate-950/50"
              >
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {label}
                </p>
                <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="All sections" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">All Sections</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Jump directly to any workspace
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sections.map(({ href, icon: Icon, title, text }) => (
              <Link
                key={href}
                href={href}
                className="card-interactive group flex flex-col justify-between p-5"
              >
                <div>
                  <div className="mb-3 inline-flex rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <h3 className="flex items-center justify-between text-sm font-semibold">
                    {title}
                    <ArrowRight
                      size={15}
                      aria-hidden="true"
                      className="text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-indigo-500"
                    />
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {text}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="card space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Ready-to-Practice Subjects</h2>
              <Link
                href="/subjects"
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View all subjects →
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {featuredSubjects.map((s) => {
                const count = s.topics.reduce(
                  (sum, t) => sum + t.questions.length,
                  0,
                );
                return (
                  <div
                    key={s.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm">{s.name}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {count} Qs
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/practice?subject=${s.slug}`}
                        className="btn flex-1 px-2.5 py-1.5 text-xs"
                      >
                        Practice
                      </Link>
                      <Link
                        href={`/mock-tests?subject=${s.slug}`}
                        className="btn-secondary flex-1 px-2.5 py-1.5 text-xs"
                      >
                        Mock Test
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="space-y-6">
            <section className="card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Interview Tracks</h2>
                <Link
                  href="/interview"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Open tracks →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {quickTracks.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/practice?subject=${t.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-indigo-500"
                  >
                    <Code2 size={13} aria-hidden="true" />
                    {t.name}
                  </Link>
                ))}
              </div>
            </section>

            <section className="card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Leaderboard Snapshot</h2>
                <Link
                  href="/leaderboard"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Full board →
                </Link>
              </div>
              {leaderboard.length ? (
                <ol className="space-y-2">
                  {leaderboard.map((entry, idx) => (
                    <li
                      key={entry.userId}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/70"
                    >
                      <span className="font-medium">
                        #{idx + 1} {entry.user.name}
                      </span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        {entry.xp} XP
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Complete any quiz to earn XP and appear here.
                </p>
              )}
              <div className="flex gap-2 pt-1">
                <Link href="/analytics" className="btn-secondary flex-1 text-xs">
                  Analytics
                </Link>
                <Link href="/admin" className="btn-secondary flex-1 text-xs">
                  Import Bank
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
