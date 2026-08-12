import { describe, expect, it } from "vitest";
import { createVercelApp } from "./vercelApp";

describe("Vercel serverless application", () => {
  it("creates an Express handler without starting a listener", () => {
    const app = createVercelApp();

    expect(typeof app).toBe("function");
    expect(app).toHaveProperty("use");
  });
});
