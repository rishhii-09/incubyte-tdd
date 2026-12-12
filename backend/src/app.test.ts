import request from "supertest";
import app from "./app";

describe("app", () => {
  it("does not expose API routes before they are added", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(404);
  });
});
