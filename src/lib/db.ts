import { PrismaClient } from "@/generated/client/client";
import { PrismaPg } from "@prisma/adapter-pg";

const g = globalThis as unknown as { db?: PrismaClient };
const rawUrl = process.env.NETLIFY_DB_URL ?? process.env.DATABASE_URL;
// pg prints a warning for sslmode=require/prefer/verify-ca.
// uselibpqcompat=true keeps the current libpq behavior and silences the warning.
const connectionString =
  rawUrl &&
  /[?&]sslmode=(prefer|require|verify-ca)(&|$)/.test(rawUrl) &&
  !/[?&]uselibpqcompat=/.test(rawUrl)
    ? `${rawUrl}${rawUrl.includes("?") ? "&" : "?"}uselibpqcompat=true`
    : rawUrl;
export const db =
  g.db ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
if (process.env.NODE_ENV !== "production") g.db = db;
