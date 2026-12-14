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
let eventId: string;
let userId: string;
let otherUserId: string;
let adminToken: string;
let userToken: string;
let otherUserToken: string;

const daysFromNow = (days: number): Date => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date;
};

const createBooking = (
  bookingUserId: string,
  options: { tickets?: number; status?: "CONFIRMED" | "CANCELLED" } = {}
) =>
  prisma.booking.create({
    data: {
      userId: bookingUserId,
      eventId,
      tickets: options.tickets ?? 1,
      totalPrice: (options.tickets ?? 1) * 25,
      status: options.status ?? "CONFIRMED"
    }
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

  const passwordHash = await hash("User@123", 10);
  const admin = await prisma.user.create({
    data: {
      name: "Test Admin",
      email: "booking-admin@example.com",
      passwordHash: await hash("Admin@123", 10),
      role: "ADMIN"
    }
  });
  const user = await prisma.user.create({
    data: { name: "Test User", email: "booking-user@example.com", passwordHash }
  });
  const otherUser = await prisma.user.create({
    data: {
      name: "Other User",
      email: "booking-other@example.com",
      passwordHash
    }
  });
  const event = await prisma.event.create({
    data: {
      eventCode: "BOOKING-001",
      name: "Booking Test Event",
      venue: "Test Hall",
      category: "Music",
      dateTime: daysFromNow(3),
      ticketPrice: 25,
      totalSeats: 5,
      seatsAvailable: 5
    }
  });

  userId = user.id;
  otherUserId = otherUser.id;
  eventId = event.id;

  const [adminLogin, userLogin, otherUserLogin] = await Promise.all([
    request(app)
      .post("/api/auth/login")
      .send({ email: "booking-admin@example.com", password: "Admin@123" }),
    request(app)
      .post("/api/auth/login")
      .send({ email: "booking-user@example.com", password: "User@123" }),
    request(app)
      .post("/api/auth/login")
      .send({ email: "booking-other@example.com", password: "User@123" })
  ]);

  expect(adminLogin.status).toBe(200);
  expect(userLogin.status).toBe(200);
  expect(otherUserLogin.status).toBe(200);
  adminToken = adminLogin.body.token;
  userToken = userLogin.body.token;
  otherUserToken = otherUserLogin.body.token;
});

afterAll(async () => {
  await prisma.$disconnect();
  rmSync(databasePath, { force: true });
  rmSync(`${databasePath}-journal`, { force: true });
});

describe("ticket bookings", () => {
  it("books whole-number tickets, decreases availability, and locks the total price", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(201);
    expect(response.body.totalPrice).toBe(75);

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    expect(event?.seatsAvailable).toBe(2);
  });

  it("allows a regular user to book through POST /api/bookings", async () => {
    const response = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ eventId, tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.tickets).toBe(2);
    expect(response.body.totalPrice).toBe(50);
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    expect(event?.seatsAvailable).toBe(3);
  });

  it("allows an admin to book through POST /api/bookings", async () => {
    const response = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ eventId, tickets: 1 });

    expect(response.status).toBe(201);
    expect(response.body.tickets).toBe(1);
  });

  it.each([0, -1, 1.5])(
    "rejects a booking for %p tickets",
    async (tickets) => {
      const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets });

      expect(response.status).toBe(400);
      const event = await prisma.event.findUnique({ where: { id: eventId } });
      expect(event?.seatsAvailable).toBe(5);
    }
  );

  it("rejects bookings for past events", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { dateTime: daysFromNow(-1) }
    });

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
  });

  it("rejects bookings exceeding the available seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 6 });

    expect(response.status).toBe(400);
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    expect(event?.seatsAvailable).toBe(5);
  });

  it("does not overbook when two requests compete for the last seats", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { seatsAvailable: 2 }
    });

    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 }),
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${otherUserToken}`)
        .send({ tickets: 2 })
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 400]);

    const [event, bookings] = await Promise.all([
      prisma.event.findUnique({ where: { id: eventId } }),
      prisma.booking.findMany({ where: { eventId, status: "CONFIRMED" } })
    ]);
    expect(event?.seatsAvailable).toBe(0);
    expect(event?.seatsAvailable).toBeGreaterThanOrEqual(0);
    expect(bookings.reduce((total, booking) => total + booking.tickets, 0)).toBe(2);
  });
});

describe("the current user's bookings", () => {
  it("returns bookings belonging only to the logged-in user", async () => {
    const ownBooking = await createBooking(userId);
    await createBooking(otherUserId);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.map((booking: { id: string }) => booking.id)).toEqual([
      ownBooking.id
    ]);
  });
});

describe("booking cancellation", () => {
  it("cancels a confirmed booking and restores the event seats", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { seatsAvailable: 3 }
    });
    const booking = await createBooking(userId, { tickets: 2 });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    const [updatedBooking, event] = await Promise.all([
      prisma.booking.findUnique({ where: { id: booking.id } }),
      prisma.event.findUnique({ where: { id: eventId } })
    ]);
    expect(updatedBooking?.status).toBe("CANCELLED");
    expect(event?.seatsAvailable).toBe(5);
  });

  it("rejects cancelling another user's booking", async () => {
    const booking = await createBooking(otherUserId);

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(403);
  });

  it("rejects cancelling an already cancelled booking", async () => {
    const booking = await createBooking(userId, { status: "CANCELLED" });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });

  it("rejects cancelling after the event has started", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { dateTime: daysFromNow(-1), seatsAvailable: 4 }
    });
    const booking = await createBooking(userId);

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });
});

describe("adding event seats", () => {
  it("allows an admin to increase event availability", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 3 });

    expect(response.status).toBe(200);
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    expect(event?.seatsAvailable).toBe(8);
    expect(event?.totalSeats).toBe(8);
  });

  it("rejects seat increases from normal users", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 3 });

    expect(response.status).toBe(403);
  });

  it.each([0, -1])(
    "rejects adding %p seats",
    async (seats) => {
      const response = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats });

      expect(response.status).toBe(400);
      const event = await prisma.event.findUnique({ where: { id: eventId } });
      expect(event?.seatsAvailable).toBe(5);
    }
  );
});
