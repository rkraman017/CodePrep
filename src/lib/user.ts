import { db } from "@/lib/db";

const GUEST_EMAIL = "guest@codeprep.local";

/** Returns the default local user, creating it on first access without requiring login. */
export async function getActiveUser() {
  const existing = await db.user.findUnique({
    where: { email: GUEST_EMAIL },
  });
  if (existing) return existing;
  try {
    return await db.user.create({
      data: {
        name: "Learner",
        email: GUEST_EMAIL,
        passwordHash: "",
        role: "ADMIN",
      },
    });
  } catch {
    return db.user.findUniqueOrThrow({
      where: { email: GUEST_EMAIL },
    });
  }
}
