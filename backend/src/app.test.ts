import request from "supertest";

type App = typeof import("./app").default;
let app: App;

beforeAll(async () => {
  process.env.CORS_ORIGIN =
    "https://assessment.example.com, https://configured-preview.example.com";
  ({ default: app } = await import("./app"));
});

describe("app", () => {
  it("does not expose API routes before they are added", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(404);
  });

  it.each([
    "http://localhost:5173",
    "https://assessment.example.com",
    "https://configured-preview.example.com",
    "https://incubyte-tdd-rishi-patel-09.vercel.app",
    "https://incubyte-tdd-eight.vercel.app",
    "https://incubyte-preview-rishi-patel-09.vercel.app"
  ])("allows preflight requests from %s", async (origin) => {
    const response = await request(app)
      .options("/api/events")
      .set("Origin", origin)
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "authorization,content-type");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe(origin);
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
  });

  it.each(["/api/auth/login", "/api/events", "/api/bookings"])(
    "handles API preflight at %s",
    async (path) => {
      const response = await request(app)
        .options(path)
        .set("Origin", "https://incubyte-preview.vercel.app")
        .set("Access-Control-Request-Method", "POST");

      expect(response.status).toBe(204);
      expect(response.headers["access-control-allow-origin"]).toBe(
        "https://incubyte-preview.vercel.app"
      );
    }
  );

  it("does not allow unrelated Vercel origins", async () => {
    const response = await request(app)
      .options("/api/events")
      .set("Origin", "https://unrelated-project.vercel.app")
      .set("Access-Control-Request-Method", "POST");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
