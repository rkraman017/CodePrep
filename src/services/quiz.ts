import { db } from "@/lib/db";

const shuffle = <T>(a: T[]) =>
  a
    .map((v) => [Math.random(), v] as const)
    .sort((x, y) => x[0] - y[0])
    .map((x) => x[1]);

/** Never selects isCorrect or explanation. */
export async function pickQuestions(
  slug: string | undefined,
  difficulty: string | undefined,
  n: number,
) {
  const level = (["EASY", "MEDIUM", "HARD"] as const).find(
    (d) => d === difficulty,
  );
  const all = await db.question.findMany({
    where: { published: true, difficulty: level, topic: { subject: { slug } } },
    select: {
      id: true,
      text: true,
      options: { select: { id: true, text: true } },
    },
  });
  return shuffle(all)
    .slice(0, n)
    .map((q) => ({ ...q, options: shuffle(q.options) }));
}
