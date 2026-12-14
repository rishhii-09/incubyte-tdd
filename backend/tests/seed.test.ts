import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { compare } from "bcryptjs";
import { tmpdir } from "node:os";
import { relative, resolve, sep } from "node:path";
import type { PrismaClient } from "@prisma/client";

const backendDirectory = resolve(__dirname, "..");
const databasePath = resolve(tmpdir(), `incubyte-tdd-seed-${process.pid}.db`);
const databaseUrl = `file:${relative(
  resolve(backendDirectory, "prisma"),
  databasePath
).split(sep).join("/")}`;
process.env.DATABASE_URL = databaseUrl;

let prisma: PrismaClient;

function runSeed(): void {
  execFileSync(
    process.execPath,
    [
      resolve(backendDirectory, "node_modules/tsx/dist/cli.mjs"),
      resolve(backendDirectory, "prisma/seed.ts")
    ],
    {
      cwd: backendDirectory,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: "inherit"
    }
  );
}

beforeAll(async () => {
  execFileSync(
    process.execPath,
    [
      resolve(backendDirectory, "node_modules/prisma/build/index.js"),
      "migrate",
      "deploy"
    ],
    {
      cwd: backendDirectory,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: "inherit"
    }
  );

  const prismaModule = await import("@prisma/client");
  prisma = new prismaModule.PrismaClient();
});

afterAll(async () => {
  await prisma.$disconnect();
  rmSync(databasePath, { force: true });
  rmSync(`${databasePath}-journal`, { force: true });
});

it("seeds the EventDesk demo accounts and ten events idempotently", async () => {
  runSeed();

  const admin = await prisma.user.findUnique({
    where: { email: "incubyte@gmail.com" }
  });
  const user = await prisma.user.findUnique({
    where: { email: "priya@eventdesk.com" }
  });

  expect(admin).not.toBeNull();
  expect(admin?.role).toBe("ADMIN");
  expect(await compare("tdd123456", admin?.passwordHash ?? "")).toBe(true);
  expect(user).not.toBeNull();
  expect(user?.role).toBe("USER");
  expect(await compare("User@123", user?.passwordHash ?? "")).toBe(true);
  await expect(prisma.user.count()).resolves.toBe(2);

  const events = await prisma.event.findMany({ orderBy: { eventCode: "asc" } });
  expect(events).toHaveLength(10);
  expect(events.filter(({ seatsAvailable }) => seatsAvailable === 0)).toHaveLength(2);
  expect(events.filter(({ seatsAvailable }) => seatsAvailable > 0 && seatsAvailable <= 4)).toHaveLength(2);
  expect(events.filter(({ seatsAvailable }) => seatsAvailable > 4)).toHaveLength(6);
  expect(events.map(({ eventCode, name, category, venue, dateTime, ticketPrice, totalSeats, seatsAvailable }) => ({
    eventCode,
    name,
    category,
    venue,
    dateTime: dateTime.toISOString(),
    ticketPrice,
    totalSeats,
    seatsAvailable
  }))).toEqual([
    {
      eventCode: "SP-2026-001",
      name: "Bengaluru Cloud & AI Summit 2026",
      category: "Tech",
      venue: "BIEC Convention Centre, Bengaluru",
      dateTime: "2026-12-16T09:30:00.000Z",
      ticketPrice: 2999,
      totalSeats: 400,
      seatsAvailable: 400
    },
    {
      eventCode: "SP-2026-002",
      name: "Midnight Indie & Rock Festival",
      category: "Music",
      venue: "Riverside Arena, Pune",
      dateTime: "2026-12-18T19:30:00.000Z",
      ticketPrice: 1499,
      totalSeats: 250,
      seatsAvailable: 248
    },
    {
      eventCode: "SP-2026-003",
      name: "Mumbai Product & UX Design Forum",
      category: "Design",
      venue: "Jio World Convention Centre, Mumbai",
      dateTime: "2026-12-20T10:30:00.000Z",
      ticketPrice: 899,
      totalSeats: 120,
      seatsAvailable: 120
    },
    {
      eventCode: "SP-2026-004",
      name: "Global Street Food & Culinary Carnival",
      category: "Food",
      venue: "Marina Grounds, Chennai",
      dateTime: "2026-12-22T12:00:00.000Z",
      ticketPrice: 199,
      totalSeats: 500,
      seatsAvailable: 500
    },
    {
      eventCode: "SP-2026-005",
      name: "Full-Stack Craftsmanship Workshop",
      category: "Tech",
      venue: "Incubyte Innovation Hub, Ahmedabad",
      dateTime: "2026-12-24T11:00:00.000Z",
      ticketPrice: 499,
      totalSeats: 60,
      seatsAvailable: 4
    },
    {
      eventCode: "SP-2026-006",
      name: "Jazz by the Bay — New Year Eve Preview",
      category: "Music",
      venue: "Seaside Amphitheatre, Goa",
      dateTime: "2026-12-27T20:00:00.000Z",
      ticketPrice: 1200,
      totalSeats: 100,
      seatsAvailable: 0
    },
    {
      eventCode: "SP-2026-007",
      name: "New Delhi Startup & Future Tech Expo",
      category: "Tech",
      venue: "Bharat Mandapam, New Delhi",
      dateTime: "2027-01-08T09:00:00.000Z",
      ticketPrice: 1799,
      totalSeats: 300,
      seatsAvailable: 300
    },
    {
      eventCode: "SP-2026-008",
      name: "Ahmedabad Night Market Culinary Trails",
      category: "Food",
      venue: "Riverfront Event Grounds, Ahmedabad",
      dateTime: "2027-01-16T12:30:00.000Z",
      ticketPrice: 799,
      totalSeats: 220,
      seatsAvailable: 220
    },
    {
      eventCode: "SP-2026-009",
      name: "Mumbai Symphony Under the Stars",
      category: "Music",
      venue: "NCPA, Mumbai",
      dateTime: "2027-01-22T19:00:00.000Z",
      ticketPrice: 2499,
      totalSeats: 150,
      seatsAvailable: 3
    },
    {
      eventCode: "SP-2026-010",
      name: "New Delhi Winter Lights Music Festival",
      category: "Music",
      venue: "Jawaharlal Nehru Stadium, New Delhi",
      dateTime: "2027-01-30T18:30:00.000Z",
      ticketPrice: 999,
      totalSeats: 400,
      seatsAvailable: 0
    }
  ]);

  await prisma.event.update({
    where: { eventCode: "SP-2026-001" },
    data: { seatsAvailable: 399 }
  });
  runSeed();

  await expect(prisma.user.count()).resolves.toBe(2);
  await expect(prisma.event.count()).resolves.toBe(10);
  await expect(
    prisma.event.findUniqueOrThrow({
      where: { eventCode: "SP-2026-001" },
      select: { seatsAvailable: true, totalSeats: true }
    })
  ).resolves.toEqual({ seatsAvailable: 399, totalSeats: 400 });
});

