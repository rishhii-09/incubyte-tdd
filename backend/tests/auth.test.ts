import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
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
});

afterAll(async () => {
  await prisma.$disconnect();
  rmSync(databasePath, { force: true });
  rmSync(`${databasePath}-journal`, { force: true });
});

describe("authentication", () => {
  const credentials = {
    name: "Test User",
    email: "user@example.com",
    password: "User@123"
  };

  it("registers a user and returns a JWT", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(credentials);

    expect(response.status).toBe(201);
    expect(response.body.token).toEqual(expect.any(String));
  });

  it("logs in a registered user and returns a JWT", async () => {
    const registration = await request(app)
      .post("/api/auth/register")
      .send(credentials);

    expect(registration.status).toBe(201);

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: credentials.email, password: credentials.password });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
  });

  it("rejects a non-admin user with 403 on an admin route", async () => {
    const registration = await request(app)
      .post("/api/auth/register")
      .send(credentials);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${registration.body.token}`)
      .send({
        eventCode: "USER-001",
        name: "User-created event",
        venue: "Test Hall",
        category: "Music",
        dateTime: new Date(Date.now() + 86_400_000).toISOString(),
        ticketPrice: 25,
        seatsAvailable: 10
      });

    expect(response.status).toBe(403);
  });
});
