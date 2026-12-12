"use server";
import { z } from "zod";
import { getActiveUser } from "@/lib/user";
import { db } from "@/lib/db";

const input = z.object({
  ids: z.array(z.string()).min(1).max(1000),
  picks: z.record(z.string(), z.string()),
  attemptId: z.string().optional(),
});

export async function submitQuiz(raw: unknown) {
  const { id: userId } = await getActiveUser();
  const { ids, picks, attemptId } = input.parse(raw);
  const attempt = attemptId
    ? await db.testAttempt.findFirst({
        where: { id: attemptId, userId, submittedAt: null },
        include: { test: { include: { questions: { select: { id: true } } } } },
      })
    : null;
  if (attemptId && !attempt) throw new Error("Test already submitted");
  const questions = await db.question.findMany({
    where: {
      id: { in: attempt ? attempt.test.questions.map((q) => q.id) : ids },
      published: true,
    },
    include: { options: true, topic: true },
  });
  // Mock tests: answers sent after the time limit (plus 30s grace) do not count.
  const spent = attempt
    ? Math.round((Date.now() - attempt.startedAt.getTime()) / 1000)
    : 0;
  const late = !!attempt && spent > attempt.test.durationMin * 60 + 30;
  let score = 0,
    correct = 0,
    wrong = 0;
  const results = [];
  for (const q of questions) {
    const right = q.options.find((o) => o.isCorrect)!;
    const chosen = late
      ? undefined
      : q.options.find((o) => o.id === picks[q.id]);
    if (chosen) {
      const ok = chosen.id === right.id;
      if (ok) {
        correct++;
        score += q.marks;
      } else {
        wrong++;
        if (attempt) score -= q.negativeMarks;
      }
      await db.userAnswer.create({
        data: {
          userId,
          questionId: q.id,
          optionId: chosen.id,
          attemptId: attempt?.id,
          isCorrect: ok,
        },
      });
      const subjectId = q.topic.subjectId;
      await db.userProgress.upsert({
        where: { userId_subjectId: { userId, subjectId } },
        create: { userId, subjectId, attempted: 1, correct: ok ? 1 : 0 },
        update: {
          attempted: { increment: 1 },
          correct: { increment: ok ? 1 : 0 },
        },
      });
    }
    results.push({
      id: q.id,
      text: q.text,
      yours: chosen?.text ?? "Not answered",
      answer: right.text,
      explanation: q.explanation,
      ok: chosen?.id === right.id,
    });
  }
  const maxScore = questions.reduce((s, q) => s + q.marks, 0);
  if (attempt)
    await db.testAttempt.update({
      where: { id: attempt.id },
      data: {
        submittedAt: new Date(),
        score,
        maxScore,
        timeSpent: Math.min(spent, attempt.test.durationMin * 60),
      },
    });
  await db.leaderboard.upsert({
    where: { userId },
    create: { userId, xp: correct * 10 },
    update: { xp: { increment: correct * 10 } },
  });
  return {
    score,
    maxScore,
    correct,
    wrong,
    skipped: questions.length - correct - wrong,
    results,
  };
}
