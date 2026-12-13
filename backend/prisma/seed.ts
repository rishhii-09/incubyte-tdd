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
    totalSeats: 400,
    seatsAvailable: 400
  },
  {
    eventCode: "SP-2026-002",
    name: "Midnight Indie & Rock Festival",
    venue: "Riverside Arena, Pune",
    category: "Music",
    dateTime: new Date("2026-12-18T19:30:00Z"),
    ticketPrice: 1499,
    totalSeats: 250,
    seatsAvailable: 248
  },
  {
    eventCode: "SP-2026-003",
    name: "Mumbai Product & UX Design Forum",
    venue: "Jio World Convention Centre, Mumbai",
    category: "Design",
    dateTime: new Date("2026-12-20T10:30:00Z"),
    ticketPrice: 899,
    totalSeats: 120,
    seatsAvailable: 120
  },
  {
    eventCode: "SP-2026-004",
    name: "Global Street Food & Culinary Carnival",
    venue: "Marina Grounds, Chennai",
    category: "Food",
    dateTime: new Date("2026-12-22T12:00:00Z"),
    ticketPrice: 199,
    totalSeats: 500,
    seatsAvailable: 500
  },
  {
    eventCode: "SP-2026-005",
    name: "Full-Stack Craftsmanship Workshop",
    venue: "Incubyte Innovation Hub, Ahmedabad",
    category: "Tech",
    dateTime: new Date("2026-12-24T11:00:00Z"),
    ticketPrice: 499,
    totalSeats: 60,
    seatsAvailable: 4
  },
  {
    eventCode: "SP-2026-006",
    name: "Jazz by the Bay — New Year Eve Preview",
    venue: "Seaside Amphitheatre, Goa",
    category: "Music",
    dateTime: new Date("2026-12-27T20:00:00Z"),
    ticketPrice: 1200,
    totalSeats: 100,
    seatsAvailable: 0
  },
  {
    eventCode: "SP-2026-007",
    name: "New Delhi Startup & Future Tech Expo",
    venue: "Bharat Mandapam, New Delhi",
    category: "Tech",
    dateTime: new Date("2027-01-08T09:00:00Z"),
    ticketPrice: 1799,
    totalSeats: 300,
    seatsAvailable: 300
  },
  {
    eventCode: "SP-2026-008",
    name: "Ahmedabad Night Market Culinary Trails",
    venue: "Riverfront Event Grounds, Ahmedabad",
    category: "Food",
    dateTime: new Date("2027-01-16T12:30:00Z"),
    ticketPrice: 799,
    totalSeats: 220,
    seatsAvailable: 220
  },
  {
    eventCode: "SP-2026-009",
    name: "Mumbai Symphony Under the Stars",
    venue: "NCPA, Mumbai",
    category: "Music",
    dateTime: new Date("2027-01-22T19:00:00Z"),
    ticketPrice: 2499,
    totalSeats: 150,
    seatsAvailable: 3
  },
  {
    eventCode: "SP-2026-010",
    name: "New Delhi Winter Lights Music Festival",
    venue: "Jawaharlal Nehru Stadium, New Delhi",
    category: "Music",
    dateTime: new Date("2027-01-30T18:30:00Z"),
    ticketPrice: 999,
    totalSeats: 400,
    seatsAvailable: 0
  }
];

async function main(): Promise<void> {
  const adminPasswordHash = await hash("Admin@123", 10);
  const userPasswordHash = await hash("User@123", 10);

  await prisma.user.upsert({
    where: { email: "admin@eventdesk.com" },
    update: {
      name: "EventDesk Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN"
    },
    create: {
      name: "EventDesk Admin",
      email: "admin@eventdesk.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN"
    }
  });

  await prisma.user.upsert({
    where: { email: "priya@eventdesk.com" },
    update: {
      name: "Priya Sharma",
      passwordHash: userPasswordHash,
      role: "USER"
    },
    create: {
      name: "Priya Sharma",
      email: "priya@eventdesk.com",
      passwordHash: userPasswordHash,
      role: "USER"
    }
  });

  for (const event of events) {
    const { seatsAvailable, ...eventDetails } = event;
    const existing = await prisma.event.findUnique({
      where: { eventCode: event.eventCode },
      select: { totalSeats: true, seatsAvailable: true }
    });
    const totalSeats = Math.max(
      event.totalSeats,
      existing?.totalSeats ?? 0,
      existing?.seatsAvailable ?? 0
    );
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: { ...eventDetails, totalSeats },
      create: { ...eventDetails, totalSeats, seatsAvailable }
    });
  }

  console.info("Demo admin account:");
  console.info("Email: admin@eventdesk.com");
  console.info("Password: Admin@123");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
