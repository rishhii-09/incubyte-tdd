import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const events = [
  {
    eventCode: "SP-2026-001",
    name: "Bengaluru Cloud & AI Summit 2026",
    venue: "BIEC Convention Centre, Bengaluru",
    category: "Tech",
    dateTime: new Date("2026-12-16T09:30:00Z"),
    ticketPrice: 2999,
    seatsAvailable: 400
  },
  {
    eventCode: "SP-2026-002",
    name: "Midnight Indie & Rock Festival",
    venue: "Riverside Arena, Pune",
    category: "Music",
    dateTime: new Date("2026-12-18T19:30:00Z"),
    ticketPrice: 1499,
    seatsAvailable: 248
  },
  {
    eventCode: "SP-2026-003",
    name: "Mumbai Product & UX Design Forum",
    venue: "Jio World Convention Centre, Mumbai",
    category: "Design",
    dateTime: new Date("2026-12-20T10:30:00Z"),
    ticketPrice: 899,
    seatsAvailable: 120
  },
  {
    eventCode: "SP-2026-004",
    name: "Global Street Food & Culinary Carnival",
    venue: "Marina Grounds, Chennai",
    category: "Food",
    dateTime: new Date("2026-12-22T12:00:00Z"),
    ticketPrice: 199,
    seatsAvailable: 500
  },
  {
    eventCode: "SP-2026-005",
    name: "Full-Stack Craftsmanship Workshop",
    venue: "Incubyte Innovation Hub, Ahmedabad",
    category: "Tech",
    dateTime: new Date("2026-12-24T11:00:00Z"),
    ticketPrice: 499,
    seatsAvailable: 4
  },
  {
    eventCode: "SP-2026-006",
    name: "Jazz by the Bay — New Year Eve Preview",
    venue: "Seaside Amphitheatre, Goa",
    category: "Music",
    dateTime: new Date("2026-12-27T20:00:00Z"),
    ticketPrice: 1200,
    seatsAvailable: 0
  }
];

async function main(): Promise<void> {
  const adminPasswordHash = await hash("Admin@123", 10);
  const userPasswordHash = await hash("User@123", 10);

  await prisma.user.upsert({
    where: { email: "admin@stagepass.com" },
    update: {
      name: "StagePass Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN"
    },
    create: {
      name: "StagePass Admin",
      email: "admin@stagepass.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN"
    }
  });

  await prisma.user.upsert({
    where: { email: "priya@stagepass.com" },
    update: {
      name: "Priya Sharma",
      passwordHash: userPasswordHash,
      role: "USER"
    },
    create: {
      name: "Priya Sharma",
      email: "priya@stagepass.com",
      passwordHash: userPasswordHash,
      role: "USER"
    }
  });

  for (const event of events) {
    const { seatsAvailable, ...eventDetails } = event;
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: eventDetails,
      create: { ...eventDetails, seatsAvailable }
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
