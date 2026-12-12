"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  Send,
  XCircle,
} from "lucide-react";
import { submitQuiz } from "@/quiz-actions";

type Q = { id: string; text: string; options: { id: string; text: string }[] };
type ReviewFilter = "all" | "wrong" | "correct" | "skipped";

export function Quiz({
  questions,
  attemptId,
  seconds,
}: {
  questions: Q[];
  attemptId?: string;
  seconds?: number;
}) {
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [left, setLeft] = useState(seconds);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof submitQuiz>>>();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const picksRef = useRef(picks);
  picksRef.current = picks;

  const submit = useCallback(async () => {
    setBusy(true);
    setError("");
    dialogRef.current?.close();
    try {
      setResult(
        await submitQuiz({
          ids: questions.map((q) => q.id),
          picks: picksRef.current,
          attemptId,
        }),
      );
    } catch {
      setError("Could not submit. Please try again.");
      setBusy(false);
    }
  }, [attemptId, questions]);

  useEffect(() => {
    if (left === undefined || result || busy) return;
    if (left <= 0) {
      submit();
      return;
    }
    const t = window.setTimeout(
      () => setLeft((s) => (s !== undefined ? s - 1 : s)),
      1000,
    );
    return () => window.clearTimeout(t);
  }, [left, result, busy, submit]);

  const q = questions[i];

  useEffect(() => {
    if (result || busy || !q) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (dialogRef.current?.open) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setI((idx) => Math.min(questions.length - 1, idx + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setI((idx) => Math.max(0, idx - 1));
      } else if (e.key.toLowerCase() === "m") {
        setMarked((m) => ({ ...m, [q.id]: !m[q.id] }));
      } else {
        const idx = ["1", "2", "3", "4"].indexOf(e.key);
        const alphaIdx = ["a", "b", "c", "d"].indexOf(e.key.toLowerCase());
        const pickIndex = idx !== -1 ? idx : alphaIdx;
        if (pickIndex !== -1 && q.options[pickIndex]) {
          const optId = q.options[pickIndex].id;
          setPicks((p) => ({ ...p, [q.id]: optId }));
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, q, questions.length, result]);

  const answeredCount = questions.filter((item) => picks[item.id]).length;
  const markedCount = questions.filter((item) => marked[item.id]).length;
  const unansweredCount = questions.length - answeredCount;

  const requestSubmit = () => {
    if (unansweredCount > 0 || attemptId) {
      dialogRef.current?.showModal();
    } else {
      submit();
    }
  };

  if (result) {
    const accuracy = questions.length
      ? Math.round((result.correct / questions.length) * 100)
      : 0;
    const filteredResults = result.results.filter((r) => {
      if (filter === "correct") return r.ok;
      if (filter === "wrong") return !r.ok && r.yours !== "Not answered";
      if (filter === "skipped") return r.yours === "Not answered";
      return true;
    });

    return (
      <div className="space-y-6">
        <div className="card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Session complete
              </p>
              <h2 className="text-2xl font-bold">
                Score {result.score} / {result.maxScore}{" "}
                <span className="text-base font-semibold text-indigo-600 dark:text-indigo-400">
                  ({accuracy}% accuracy)
                </span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn-secondary"
              >
                <RotateCcw size={16} aria-hidden="true" />
                New Set
              </button>
              <Link href="/analytics" className="btn-secondary">
                Analytics
              </Link>
              <Link href="/leaderboard" className="btn-secondary">
                Leaderboard
              </Link>
              <Link href="/dashboard" className="btn">
                Dashboard
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-emerald-500/10 p-3.5 text-emerald-700 dark:text-emerald-300">
              <p className="text-xs font-medium">Correct</p>
              <p className="text-xl font-bold">{result.correct}</p>
            </div>
            <div className="rounded-xl bg-rose-500/10 p-3.5 text-rose-700 dark:text-rose-300">
              <p className="text-xs font-medium">Wrong</p>
              <p className="text-xl font-bold">{result.wrong}</p>
            </div>
            <div className="rounded-xl bg-slate-500/10 p-3.5 text-slate-700 dark:text-slate-300">
              <p className="text-xs font-medium">Unattempted</p>
              <p className="text-xl font-bold">{result.skipped}</p>
            </div>
            <div className="rounded-xl bg-indigo-500/10 p-3.5 text-indigo-700 dark:text-indigo-300">
              <p className="text-xs font-medium">XP Earned</p>
              <p className="text-xl font-bold">+{result.correct * 10}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter results">
            {(
              [
                ["all", `All (${result.results.length})`],
                ["wrong", `Wrong (${result.wrong})`],
                ["correct", `Correct (${result.correct})`],
                ["skipped", `Unanswered (${result.skipped})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                className={`min-h-9 rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                  filter === key
                    ? "bg-indigo-600 text-white dark:bg-indigo-500"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredResults.map((r, idx) => (
            <article key={r.id} className="card space-y-3">
              <div className="flex items-start gap-3">
                {r.ok ? (
                  <CheckCircle2
                    size={20}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-emerald-500"
                  />
                ) : (
                  <XCircle
                    size={20}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-rose-500"
                  />
                )}
                <p className="whitespace-pre-wrap text-base font-semibold leading-relaxed">
                  {idx + 1}. {r.text}
                </p>
              </div>
              <div className="grid gap-2 pl-8 text-sm sm:grid-cols-2">
                <p
                  className={`rounded-xl px-3 py-2 ${
                    r.ok
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  <span className="font-semibold">Your answer:</span> {r.yours}
                </p>
                <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-emerald-700 dark:text-emerald-300">
                  <span className="font-semibold">Correct answer:</span>{" "}
                  {r.answer}
                </p>
              </div>
              <p className="ml-8 rounded-xl bg-slate-100 p-3 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                <span className="font-semibold">Explanation:</span>{" "}
                {r.explanation}
              </p>
            </article>
          ))}
          {!filteredResults.length && (
            <p className="card text-sm text-slate-500 dark:text-slate-400">
              No questions match this filter.
            </p>
          )}
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((i + 1) / questions.length) * 100);
  const timerUrgent = left !== undefined && left <= 30;
  const timerWarn = left !== undefined && left > 30 && left <= 120;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_270px] lg:items-start">
      <div className="card space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <span>
                Question {i + 1} of {questions.length}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {answeredCount} answered
              </span>
            </div>
            {left !== undefined && (
              <span
                aria-live="off"
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold tabular-nums ${
                  timerUrgent
                    ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    : timerWarn
                      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      : "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
                }`}
              >
                <Clock size={15} aria-hidden="true" />
                {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
              </span>
            )}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-[width] duration-300 dark:bg-indigo-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <p className="whitespace-pre-wrap text-lg font-medium leading-relaxed">
          {q.text}
        </p>

        <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
          {q.options.map((o, optIdx) => {
            const selected = picks[q.id] === o.id;
            const letter = "ABCD"[optIdx] ?? String(optIdx + 1);
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setPicks({ ...picks, [q.id]: o.id })}
                className={`flex min-h-12 w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition ${
                  selected
                    ? "border-indigo-500 bg-indigo-500/10 shadow-xs dark:bg-indigo-500/15"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800/70"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition ${
                    selected
                      ? "bg-indigo-600 text-white dark:bg-indigo-500"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {letter}
                </span>
                <span className="pt-0.5 text-base leading-relaxed">{o.text}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-secondary"
              disabled={!i}
              onClick={() => setI(i - 1)}
            >
              <ChevronLeft size={16} aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={i === questions.length - 1}
              onClick={() => setI(i + 1)}
            >
              Next
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-pressed={!!marked[q.id]}
              className={`btn-secondary ${
                marked[q.id]
                  ? "border-amber-400 bg-amber-500/15 text-amber-700 dark:border-amber-500/50 dark:text-amber-300"
                  : ""
              }`}
              onClick={() => setMarked({ ...marked, [q.id]: !marked[q.id] })}
            >
              <Bookmark size={16} aria-hidden="true" />
              {marked[q.id] ? "Marked" : "Mark"}
            </button>
            {picks[q.id] && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  const next = { ...picks };
                  delete next[q.id];
                  setPicks(next);
                }}
              >
                Clear
              </button>
            )}
          </div>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={requestSubmit}
          >
            <Send size={16} aria-hidden="true" />
            {busy ? "Submitting..." : "Submit"}
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Shortcuts: <kbd className="rounded border px-1.5 py-0.5">1</kbd>–
          <kbd className="rounded border px-1.5 py-0.5">4</kbd> or{" "}
          <kbd className="rounded border px-1.5 py-0.5">A</kbd>–
          <kbd className="rounded border px-1.5 py-0.5">D</kbd> select ·{" "}
          <kbd className="rounded border px-1.5 py-0.5">←</kbd>/
          <kbd className="rounded border px-1.5 py-0.5">→</kbd> navigate ·{" "}
          <kbd className="rounded border px-1.5 py-0.5">M</kbd> mark
        </p>
      </div>

      <aside className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Question Palette</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {answeredCount}/{questions.length}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((x, n) => {
            const isCurrent = n === i;
            const isMarked = marked[x.id];
            const isPicked = picks[x.id];
            return (
              <button
                key={x.id}
                type="button"
                onClick={() => setI(n)}
                aria-label={`Question ${n + 1}${isMarked ? ", marked" : isPicked ? ", answered" : ", unanswered"}`}
                aria-current={isCurrent ? "step" : undefined}
                className={`h-10 rounded-xl text-sm font-semibold transition ${
                  isCurrent
                    ? "ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900"
                    : ""
                } ${
                  isMarked
                    ? "bg-amber-500 text-white"
                    : isPicked
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {n + 1}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-600" /> Answered ({answeredCount})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-amber-500" /> Marked ({markedCount})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-slate-200 dark:bg-slate-700" /> Unanswered ({unansweredCount})
          </span>
        </div>
      </aside>

      <dialog
        ref={dialogRef}
        aria-labelledby="submit-dialog-title"
        className="m-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        <h2 id="submit-dialog-title" className="text-lg font-bold">
          Submit your answers?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          You have answered <strong>{answeredCount}</strong> of{" "}
          <strong>{questions.length}</strong> questions
          {unansweredCount > 0 ? ` (${unansweredCount} unanswered)` : ""}
          {markedCount > 0 ? ` and marked ${markedCount} for review` : ""}.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => dialogRef.current?.close()}
          >
            Keep Reviewing
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={submit}
          >
            {busy ? "Submitting..." : "Submit Now"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
