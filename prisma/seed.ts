import "dotenv/config";
import rows from "./questions.json";
import { db } from "../src/lib/db";
import { importQuestions, slugify } from "../src/services/import";

const subjects =
  "DSA,Operating Systems,DBMS,Computer Networks,OOP,Java Programming,Python Programming,C Programming,C++ Programming,JavaScript,React.js,Next.js,HTML5 and CSS3,Software Engineering,Software Testing,Computer Organization and Architecture,Theory of Computation,Compiler Design,Discrete Mathematics,Artificial Intelligence,Machine Learning,Cloud Computing,Cyber Security,Web Development,Computer Graphics,Data Science,Distributed Systems,System Design,DevOps,Git and GitHub,SQL and Database Queries,Linux and Unix,Agile and Scrum,Microservices Architecture,REST APIs,Blockchain Fundamentals".split(
    ",",
  );

async function main() {
  for (const name of subjects)
    await db.subject.upsert({
      where: { name },
      update: {},
      create: {
        name,
        slug: slugify(name),
        description: `Practice questions on ${name}.`,
      },
    });
  console.log("Questions added:", await importQuestions(rows));
  if (process.env.ADMIN_EMAIL)
    await db.user.updateMany({
      where: { email: process.env.ADMIN_EMAIL.toLowerCase() },
      data: { role: "ADMIN" },
    });
  await db.$disconnect();
}
main();
