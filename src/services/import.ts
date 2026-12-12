import { z } from "zod";
import { db } from "@/lib/db";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/\+/g, "p")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const row = z.tuple([
  z.string().min(1),
  z.string().min(1),
  z.enum(["EASY", "MEDIUM", "HARD"]),
  z.string().min(5),
  z.array(z.string().min(1)).length(4),
  z.number().int().min(0).max(3),
  z.string().min(5),
]);

/** Row: [subject, topic, difficulty, question, [4 options], correctIndex, explanation] */
export async function importQuestions(data: unknown) {
  let added = 0;
  for (const [
    name,
    topicName,
    difficulty,
    text,
    options,
    answer,
    explanation,
  ] of z.array(row).parse(data)) {
    const subject = await db.subject.upsert({
      where: { name },
      update: {},
      create: {
        name,
        slug: slugify(name),
        description: `Practice questions on ${name}.`,
      },
    });
    const topic = await db.topic.upsert({
      where: { subjectId_name: { subjectId: subject.id, name: topicName } },
      update: {},
      create: { name: topicName, subjectId: subject.id },
    });
    if (await db.question.findFirst({ where: { topicId: topic.id, text } }))
      continue;
    await db.question.create({
      data: {
        topicId: topic.id,
        text,
        explanation,
        concept: topicName,
        difficulty,
        negativeMarks: 0.25,
        published: true,
        options: {
          create: options.map((o, i) => ({
            label: "ABCD"[i],
            text: o,
            isCorrect: i === answer,
          })),
        },
      },
    });
    added++;
  }
  return added;
}
