import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("Serverless Cloud Resume Worker", () => {
  it("returns healthy status from /api/health", async () => {
    const response = await SELF.fetch("https://example.com/api/health");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: "ok",
      service: "serverless-cloud-resume",
    });
  });

  it("returns visitor count from /api/visitors", async () => {
    const response = await SELF.fetch("https://example.com/api/visitors");

    expect(response.status).toBe(200);

    const data = (await response.json()) as { visits: number };

    expect(data).toHaveProperty("visits");
    expect(typeof data.visits).toBe("number");
  });

  it("returns 405 for unsupported visitor endpoint methods", async () => {
    const response = await SELF.fetch("https://example.com/api/visitors", {
      method: "POST",
    });

    expect(response.status).toBe(405);
    expect(await response.json()).toEqual({
      error: "Method not allowed",
    });
  });
});
