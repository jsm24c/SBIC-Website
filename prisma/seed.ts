// Seed a couple of example events so the public /events page has content.
// Run with: npm run db:seed
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const inDays = (d: number, hour = 18) => {
  const date = new Date();
  date.setDate(date.getDate() + d);
  date.setHours(hour, 0, 0, 0);
  return date;
};

async function main() {
  await prisma.event.createMany({
    data: [
      {
        title: "General Body Meeting — Fall Kickoff",
        description:
          "Meet the e-board, hear the semester roadmap, and connect with other members. Free food, as always.",
        startsAt: inDays(7),
        location: "Love Building, Room 103",
        isPublished: true,
      },
      {
        title: "Resume & Internship Workshop",
        description:
          "Bring your laptop and a draft resume. We'll cover what recruiters at big tech and startups actually look for, then do live peer reviews.",
        startsAt: inDays(14, 17),
        location: "Dirac Science Library, Room 208",
        link: "https://fsu.campuslabs.com/engage/",
        isPublished: true,
      },
      {
        title: "Draft: Spring Hackathon Planning",
        description: "Internal planning meeting — not public yet.",
        startsAt: inDays(30),
        isPublished: false,
      },
    ],
  });
  console.log("Seeded events ✔");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
