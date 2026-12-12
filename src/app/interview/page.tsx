import Link from "next/link";
import { ArrowRight, Code2 } from "lucide-react";
import { HrRehearsal } from "@/components/hr-rehearsal";

const tracks = [
  { name: "Java", slug: "java-programming", desc: "OOP, JVM internals, collections & concurrency" },
  { name: "Python", slug: "python-programming", desc: "Data structures, idioms, generators & typing" },
  { name: "C", slug: "c-programming", desc: "Pointers, memory layout, structs & bit ops" },
  { name: "C++", slug: "cpp-programming", desc: "STL, RAII, templates & move semantics" },
  { name: "Frontend", slug: "javascript", desc: "Event loop, closures, DOM & async patterns" },
  { name: "Backend", slug: "rest-apis", desc: "HTTP semantics, auth, caching & API design" },
  { name: "Database", slug: "dbms", desc: "Normalization, ACID, indexing & query plans" },
  { name: "DSA", slug: "dsa", desc: "Trees, graphs, DP, sliding window & complexity" },
  { name: "System Design", slug: "system-design", desc: "Scaling, load balancing, queues & sharding" },
] as const;

export default function Page() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Interview Preparation
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Pick a role track for targeted technical practice, or rehearse common HR prompts below.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/subjects" className="btn-secondary">
            All Subjects
          </Link>
          <Link href="/analytics" className="btn-secondary">
            Analytics
          </Link>
        </div>
      </div>

      <section aria-label="Role tracks" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tracks.map((t) => (
          <article
            key={t.slug}
            className="card-interactive flex flex-col justify-between gap-4 p-5"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Code2 size={17} aria-hidden="true" className="text-indigo-500" />
                  {t.name} Interview
                </span>
                <ArrowRight size={16} aria-hidden="true" className="text-slate-400" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.desc}
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/practice?subject=${t.slug}`}
                className="btn flex-1 px-3 py-1.5 text-xs"
              >
                Practice
              </Link>
              <Link
                href={`/mock-tests?subject=${t.slug}`}
                className="btn-secondary flex-1 px-3 py-1.5 text-xs"
              >
                Mock Test
              </Link>
            </div>
          </article>
        ))}
      </section>

      <HrRehearsal />
    </div>
  );
}
