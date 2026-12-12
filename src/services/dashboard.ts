import { db } from "@/lib/db";

const day = (d: Date) =>
  d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export async function getDashboard(userId: string) {
  const [total, answers, attempts, progress] = await Promise.all([
    db.question.count({ where: { published: true } }),
    db.userAnswer.findMany({
      where: { userId },
      select: { isCorrect: true, createdAt: true },
    }),
    db.testAttempt.findMany({
      where: { userId, submittedAt: { not: null } },
      include: { test: true },
      orderBy: { submittedAt: "desc" },
    }),
    db.userProgress.findMany({ where: { userId }, include: { subject: true } }),
  ]);
  const correct = answers.filter((a) => a.isCorrect).length;
  const days = new Set(answers.map((a) => day(a.createdAt)));
  const ago = (n: number) => new Date(Date.now() - n * 864e5);
  let streak = 0;
  while (days.has(day(ago(streak)))) streak++;
  const chart = [6, 5, 4, 3, 2, 1, 0].map((n) => ({
    day: day(ago(n)).slice(5),
    questions: answers.filter((a) => day(a.createdAt) === day(ago(n))).length,
  }));
  const stats = [
    ["Questions available", total],
    ["Attempted", answers.length],
    ["Correct", correct],
    ["Incorrect", answers.length - correct],
    [
      "Accuracy",
      answers.length ? `${Math.round((correct / answers.length) * 100)}%` : "–",
    ],
    ["Tests completed", attempts.length],
    ["Study streak", `${streak} days`],
    [
      "Test time",
      `${Math.round(attempts.reduce((s, a) => s + a.timeSpent, 0) / 60)} min`,
    ],
  ];
  const weakest = [...progress]
    .filter((p) => p.attempted)
    .sort((a, b) => a.correct / a.attempted - b.correct / b.attempted);
  return { stats, chart, progress, attempts, weakest };
}
