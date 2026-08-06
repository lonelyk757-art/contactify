import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// Mock database functions
vi.mock("./db", () => ({
  createContact: vi.fn(async (name: string, phoneNumber: string) => ({
    insertId: 1,
  })),
  getAllContacts: vi.fn(async () => [
    {
      id: 1,
      name: "John Doe",
      phoneNumber: "+2348134135799",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  getContactCount: vi.fn(async () => 1),
  getConfigValue: vi.fn(async (key: string) => {
    if (key === "targetCount") return "300";
    return null;
  }),
  setConfigValue: vi.fn(async () => {}),
  updateContact: vi.fn(async () => {}),
  deleteContact: vi.fn(async () => {}),
}));

function createAdminContext(): TrpcContext {
  const admin: User = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user: admin,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("contacts router", () => {
  it("should submit a contact with valid data", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.submit({
      name: "Jane Smith",
      phoneNumber: "+2348134135799",
    });

    expect(result).toEqual({
      success: true,
      totalContacts: expect.any(Number),
    });
  });

  it("should get progress with current and target counts", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.getProgress();

    expect(result).toEqual({
      current: expect.any(Number),
      target: expect.any(Number),
      percentage: expect.any(Number),
    });
    expect(result.percentage).toBeGreaterThanOrEqual(0);
    expect(result.percentage).toBeLessThanOrEqual(100);
  });

  it("should list contacts for admin users", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.list();

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("phoneNumber");
    }
  });

  it("should deny contact list access to non-admin users", async () => {
    const user: User = {
      id: 2,
      openId: "regular-user",
      email: "user@example.com",
      name: "Regular User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };

    const ctx: TrpcContext = {
      user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);

    try {
      await caller.contacts.list();
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("should generate VCF content for admin users", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.generateVCF();

    expect(result).toHaveProperty("vcfContent");
    expect(result).toHaveProperty("filename");
    expect(typeof result.vcfContent).toBe("string");
    expect(result.vcfContent).toContain("BEGIN:VCARD");
    expect(result.vcfContent).toContain("END:VCARD");
    expect(result.filename).toMatch(/^contactify-contacts-\d{4}-\d{2}-\d{2}\.vcf$/);
  });
});

describe("config router", () => {
  it("should get default target count", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.config.getTargetCount();

    expect(result).toEqual({
      targetCount: expect.any(Number),
    });
    expect(result.targetCount).toBeGreaterThan(0);
  });

  it("should set target count for admin users", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.config.setTargetCount({ targetCount: 500 });

    expect(result).toEqual({ success: true });
  });

  it("should deny target count update to non-admin users", async () => {
    const user: User = {
      id: 2,
      openId: "regular-user",
      email: "user@example.com",
      name: "Regular User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };

    const ctx: TrpcContext = {
      user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);

    try {
      await caller.config.setTargetCount({ targetCount: 500 });
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });
});
