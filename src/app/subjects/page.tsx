import { getActiveUser } from "@/lib/user";
import { db } from "@/lib/db";
import { SubjectsBrowser } from "@/components/subjects-browser";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { id: userId } = await getActiveUser();
  const subjects = await db.subject.findMany({
    orderBy: { name: "asc" },
    include: {
      progress: { where: { userId } },
      topics: {
        include: {
          questions: {
            where: { published: true },
            select: { difficulty: true },
          },
        },
      },
    },
  });

  const items = subjects.map((s) => {
    const qs = s.topics.flatMap((t) => t.questions);
    const count = (d: string) => qs.filter((q) => q.difficulty === d).length;
    return {
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description,
      total: qs.length,
      easy: count("EASY"),
      medium: count("MEDIUM"),
      hard: count("HARD"),
      attempted: s.progress[0]?.attempted ?? 0,
      correct: s.progress[0]?.correct ?? 0,
    };
  });

  return <SubjectsBrowser items={items} />;
}
