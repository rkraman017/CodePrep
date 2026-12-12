import { PrismaClient } from "@/generated/client/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const g = globalThis as unknown as { db?: PrismaClient };
export const db =
  g.db ??
  new PrismaClient({
    adapter: new PrismaBetterSqlite3({
      url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
    }),
  });
if (process.env.NODE_ENV !== "production") g.db = db;
