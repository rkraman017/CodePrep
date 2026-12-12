import { redirect } from "next/navigation";
import { Upload } from "lucide-react";
import { db } from "@/lib/db";
import { importQuestions } from "@/services/import";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  const { msg } = await searchParams;

  async function upload(form: FormData) {
    "use server";
    let message: string;
    try {
      message = `Added ${await importQuestions(JSON.parse(await (form.get("file") as File).text()))} questions.`;
    } catch {
      message = "Import failed. Check the file format.";
    }
    redirect(`/admin?msg=${encodeURIComponent(message)}`);
  }

  const [users, questions, tests] = await Promise.all([
    db.user.count(),
    db.question.count(),
    db.testAttempt.count({ where: { submittedAt: { not: null } } }),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Import Question Bank
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Upload JSON question batches to expand your local SQLite bank.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4">
          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">
            Users
          </p>
          <p className="mt-1 text-2xl font-bold">{users}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">
            Questions
          </p>
          <p className="mt-1 text-2xl font-bold">{questions}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">
            Tests Submitted
          </p>
          <p className="mt-1 text-2xl font-bold">{tests}</p>
        </div>
      </div>

      <form action={upload} className="card space-y-4">
        <div className="space-y-1">
          <label htmlFor="json-import" className="block text-sm font-semibold">
            Select JSON File
          </label>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Format: <code>[subject, topic, difficulty, question, [4 options], correctIndex, explanation]</code> (same as <code>prisma/questions.json</code>).
          </p>
        </div>
        <input
          id="json-import"
          type="file"
          name="file"
          accept=".json"
          required
          className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-500 dark:border-slate-700 dark:bg-slate-800/50"
        />
        <button className="btn">
          <Upload size={16} aria-hidden="true" />
          Import Questions
        </button>
        {msg && (
          <p
            role="status"
            className="rounded-xl bg-indigo-500/10 p-3 text-sm font-medium text-indigo-700 dark:text-indigo-300"
          >
            {msg}
          </p>
        )}
      </form>
    </div>
  );
}
