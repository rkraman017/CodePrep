import Link from "next/link";
import { Medal, Target, Trophy } from "lucide-react";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await db.leaderboard.findMany({
    orderBy: { xp: "desc" },
    take: 20,
    include: { user: { select: { name: true } } },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <Trophy size={26} aria-hidden="true" className="text-amber-500" />
            Leaderboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Earn +10 XP for every correct answer across practice and mock tests.
          </p>
        </div>
        <Link href="/practice" className="btn">
          <Target size={16} aria-hidden="true" />
          Earn XP
        </Link>
      </div>

      {!rows.length ? (
        <div className="card space-y-2 text-center">
          <p className="font-semibold">No XP earned yet</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Finish your first practice quiz to appear on the leaderboard.
          </p>
        </div>
      ) : (
        <ol className="space-y-2.5">
          {rows.map((r, idx) => (
            <li
              key={r.userId}
              className="card flex items-center justify-between gap-4 p-4"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold ${
                    idx === 0
                      ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : idx === 1
                        ? "bg-slate-300/40 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                        : idx === 2
                          ? "bg-orange-500/15 text-orange-600 dark:text-orange-400"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {idx < 3 ? <Medal size={18} aria-hidden="true" /> : `#${idx + 1}`}
                </span>
                <span className="font-semibold">{r.user.name}</span>
              </div>
              <span className="rounded-full bg-indigo-500/10 px-3.5 py-1 text-sm font-bold text-indigo-700 dark:text-indigo-300">
                {r.xp} XP
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
