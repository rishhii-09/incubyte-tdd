import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { hash } from "bcryptjs";
import { tmpdir } from "node:os";
import { relative, resolve, sep } from "node:path";
import type { PrismaClient } from "@prisma/client";
import request from "supertest";

const backendDirectory = resolve(__dirname, "..");
const databasePath = resolve(tmpdir(), `incubyte-tdd-tests-${process.pid}.db`);
const databaseUrl = `file:${relative(
  resolve(backendDirectory, "prisma"),
  databasePath
).split(sep).join("/")}`;
process.env.DATABASE_URL = databaseUrl;

type App = typeof import("../src/app").default;
let app: App;
let prisma: PrismaClient;
let adminToken: string;

const daysFromNow = (days: number): Date => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date;
};

const eventData = (overrides: Partial<{
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  totalSeats: number;
  seatsAvailable: number;
}> = {}) => ({
  eventCode: "EVENT-001",
  name: "Jazz Night",
  venue: "Grand Hall",
  category: "Music",
  dateTime: daysFromNow(10),
  ticketPrice: 50,
  seatsAvailable: 100,
  ...overrides
});

beforeAll(async () => {
  execFileSync(
    process.execPath,
    [resolve(backendDirectory, "node_modules/prisma/build/index.js"), "migrate", "deploy"],
    {
      cwd: backendDirectory,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: "inherit"
    }
  );
  ({ default: app } = await import("../src/app"));
  ({ prisma } = await import("../src/repositories/prisma"));
});

beforeEach(async () => {
  await prisma.$connect();
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      name: "Test Admin",
      email: "admin@example.com",
      passwordHash: await hash("Admin@123", 10),
      role: "ADMIN"
    }
  });

  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@example.com", password: "Admin@123" });
  adminToken = login.body.token;
});

afterAll(async () => {
  await prisma.$disconnect();
  rmSync(databasePath, { force: true });
  rmSync(`${databasePath}-journal`, { force: true });
});

describe("events", () => {
  it("allows an admin to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventData(),
        dateTime: eventData().dateTime.toISOString()
      });

    expect(response.status).toBe(201);
    expect(response.body.eventCode).toBe("EVENT-001");
    expect(response.body.totalSeats).toBe(100);
  });

  it("rejects duplicate event codes", async () => {
    const event = {
      ...eventData(),
      dateTime: eventData().dateTime.toISOString()
    };

    const first = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(event);
    expect(first.status).toBe(201);

    const duplicate = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(event);

    expect(duplicate.status).toBe(409);
  });

  it("lists upcoming events and excludes past events", async () => {
    await prisma.event.create({
      data: eventData({
        eventCode: "PAST-001",
        name: "Past Event",
        dateTime: daysFromNow(-2)
      })
    });
    await prisma.event.create({
      data: eventData({
        eventCode: "FUTURE-001",
        name: "Future Event",
        dateTime: daysFromNow(2)
      })
    });

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.map((event: { name: string }) => event.name)).toContain(
      "Future Event"
    );
    expect(response.body.map((event: { name: string }) => event.name)).not.toContain(
      "Past Event"
    );
  });

  it("searches events by name, venue, category, date range, and price range", async () => {
    const jazzDate = daysFromNow(10);
    const techDate = daysFromNow(20);
    const theatreDate = daysFromNow(30);
    await prisma.event.create({
      data: eventData({ eventCode: "JAZZ-001", name: "Jazz Night", dateTime: jazzDate })
    });
    await prisma.event.create({
      data: eventData({
        eventCode: "TECH-001",
        name: "Tech Summit",
        venue: "Convention Center",
        category: "Technology",
        dateTime: techDate,
        ticketPrice: 100
      })
    });
    await prisma.event.create({
      data: eventData({
        eventCode: "PLAY-001",
        name: "Classic Play",
        category: "Theatre",
        dateTime: theatreDate,
        ticketPrice: 75
      })
    });

    const dateStart = new Date(techDate.getTime() - 86_400_000).toISOString();
    const dateEnd = new Date(techDate.getTime() + 86_400_000).toISOString();
    const searches = [
      { query: { name: "Jazz" }, expectedName: "Jazz Night" },
      { query: { venue: "Convention" }, expectedName: "Tech Summit" },
      { query: { category: "Theatre" }, expectedName: "Classic Play" },
      { query: { startDate: dateStart, endDate: dateEnd }, expectedName: "Tech Summit" },
      { query: { minPrice: 60, maxPrice: 80 }, expectedName: "Classic Play" }
    ];

    for (const { query, expectedName } of searches) {
      const response = await request(app).get("/api/events/search").query(query);

      expect(response.status).toBe(200);
      expect(response.body.map((event: { name: string }) => event.name)).toContain(
        expectedName
      );
    }
  });

  it("updates an event by id", async () => {
    const existing = await prisma.event.create({
      data: eventData({ seatsAvailable: 5, totalSeats: 10 })
    });
    const response = await request(app)
      .put(`/api/events/${existing.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventData({ name: "Updated Jazz Night", seatsAvailable: 7 }),
        dateTime: eventData().dateTime.toISOString()
      });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Updated Jazz Night");
    expect(response.body.totalSeats).toBe(12);
  });

  it("deletes an event by id", async () => {
    const existing = await prisma.event.create({ data: eventData() });
    const response = await request(app)
      .delete(`/api/events/${existing.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(204);
    await expect(
      prisma.event.findUnique({ where: { id: existing.id } })
    ).resolves.toBeNull();
  });
});
