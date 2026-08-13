import { beforeEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const mockContacts = [
  {
    id: 1,
    name: "John Doe",
    phone: "+2348134135799",
    created_at: "2026-08-12T10:00:00.000Z",
  },
];

const dbMocks = vi.hoisted(() => ({
  getContacts: vi.fn(async () => mockContacts),
  addContact: vi.fn(async (name: string, phone: string) => ({
    id: 2,
    name,
    phone,
    created_at: "2026-08-12T10:00:00.000Z",
  })),
  updateContact: vi.fn(async (id: number, name: string, phone: string) => ({ id, name, phone })),
  deleteContact: vi.fn(async () => ({ success: true })),
  getConfig: vi.fn(async (key: string, defaultValue = "300") => {
    if (key === "target_count") return "300";
    return defaultValue;
  }),
  setConfig: vi.fn(async (key: string, value: string) => ({ key, value })),
}));

vi.mock("./db", () => dbMocks);

vi.mock("./vcf", () => ({
  generateVCFContent: vi.fn(() => "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:John Doe\r\nTEL;TYPE=CELL:+2348134135799\r\nEND:VCARD\r\n"),
}));

function createContext(cookie = ""): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: { cookie },
    } as TrpcContext["req"],
    res: {
      cookie: vi.fn(),
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("CONTACTIFY contact procedures", () => {
  it("creates a contact with the public form contract", async () => {
    const caller = appRouter.createCaller(createContext());
    const result = await caller.contacts.create({ name: "Jane Smith", phone: "+2348134135799" });

    expect(result.success).toBe(true);
    expect(result.contact).toMatchObject({ name: "Jane Smith", phone: "+2348134135799" });
    expect(dbMocks.addContact).toHaveBeenCalledWith("Jane Smith", "+2348134135799");
  });

  it("returns progress using the configured target and Supabase contacts", async () => {
    const caller = appRouter.createCaller(createContext());
    const result = await caller.config.get();

    expect(result).toEqual({
      targetCount: 300,
      whatsappLink: "https://chat.whatsapp.com/CxlTaR44h27Aq6Pxdtu6xt?s=cl&p=a&ilr=0",
      sponsorEnabled: false,
      sponsorTitle: "Featured Partner",
      sponsorText: "Promote your brand here and reach thousands of active networkers.",
      sponsorLink: "https://chat.whatsapp.com/CxlTaR44h27Aq6Pxdtu6xt?s=cl&p=a&ilr=0",
      sponsorBadge: "Sponsored",
      currentCount: 1,
    });
  });

  it("allows an admin to update the WhatsApp group link", async () => {
    const adminCaller = appRouter.createCaller(createContext("contactify_admin=true"));
    await expect(adminCaller.config.setWhatsappLink({
      whatsappLink: "https://chat.whatsapp.com/new-invite",
    })).resolves.toEqual({ success: true });
    expect(dbMocks.setConfig).toHaveBeenCalledWith("whatsapp_link", "https://chat.whatsapp.com/new-invite");
  });

  it("rejects WhatsApp link updates without admin access or with a non-WhatsApp URL", async () => {
    const caller = appRouter.createCaller(createContext());
    await expect(caller.config.setWhatsappLink({
      whatsappLink: "https://chat.whatsapp.com/new-invite",
    })).rejects.toThrow("Unauthorized");

    const adminCaller = appRouter.createCaller(createContext("contactify_admin=true"));
    await expect(adminCaller.config.setWhatsappLink({
      whatsappLink: "https://example.com/invite",
    })).rejects.toThrow();
  });

  it("allows only admins to update sponsored partner settings", async () => {
    const caller = appRouter.createCaller(createContext());
    await expect(caller.config.setSponsorConfig({
      sponsorEnabled: true,
      sponsorTitle: "Network Partner",
      sponsorText: "A real partner message.",
      sponsorLink: "https://partner.example.com",
      sponsorBadge: "Partner",
    })).rejects.toThrow("Unauthorized");

    const adminCaller = appRouter.createCaller(createContext("contactify_admin=true"));
    await expect(adminCaller.config.setSponsorConfig({
      sponsorEnabled: true,
      sponsorTitle: "Network Partner",
      sponsorText: "A real partner message.",
      sponsorLink: "https://partner.example.com",
      sponsorBadge: "Partner",
    })).resolves.toEqual({ success: true });
    expect(dbMocks.setConfig).toHaveBeenCalledWith("sponsor_enabled", "true");
    expect(dbMocks.setConfig).toHaveBeenCalledWith("sponsor_title", "Network Partner");
    expect(dbMocks.setConfig).toHaveBeenCalledWith("sponsor_text", "A real partner message.");
    expect(dbMocks.setConfig).toHaveBeenCalledWith("sponsor_link", "https://partner.example.com");
    expect(dbMocks.setConfig).toHaveBeenCalledWith("sponsor_badge", "Partner");
  });

  it("requires the admin cookie for the contact registry", async () => {
    const caller = appRouter.createCaller(createContext());
    await expect(caller.contacts.list()).rejects.toThrow("Unauthorized");

    const adminCaller = appRouter.createCaller(createContext("contactify_admin=true"));
    await expect(adminCaller.contacts.list()).resolves.toEqual(mockContacts);
  });

  it("allows admin contact editing and deletion", async () => {
    const caller = appRouter.createCaller(createContext("contactify_admin=true"));
    await caller.contacts.update({ id: 1, name: "Updated Name", phone: "+2348012345678" });
    await caller.contacts.delete({ id: 1 });

    expect(dbMocks.updateContact).toHaveBeenCalledWith(1, "Updated Name", "+2348012345678");
    expect(dbMocks.deleteContact).toHaveBeenCalledWith(1);
  });

  it("returns a VCF download payload for admins", async () => {
    const caller = appRouter.createCaller(createContext("contactify_admin=true"));
    const result = await caller.vcf.generate();

    expect(result.vcfText).toContain("BEGIN:VCARD");
    expect(result.vcfText).toContain("END:VCARD");
    expect(result.filename).toMatch(/^contacts_\d+\.vcf$/);
  });
});

describe("CONTACTIFY admin authentication", () => {
  it("sets an admin cookie for the configured password", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.auth.login({ password: "25809631" })).resolves.toEqual({ success: true });
    expect((ctx.res.cookie as ReturnType<typeof vi.fn>).mock.calls[0]?.[0]).toBe("contactify_admin");
  });

  it("rejects an incorrect password", async () => {
    const caller = appRouter.createCaller(createContext());
    await expect(caller.auth.login({ password: "wrong-password" })).rejects.toThrow("Invalid admin password");
  });

  it("returns an admin identity when the admin cookie is present", async () => {
    const caller = appRouter.createCaller(createContext("contactify_admin=true"));
    const result = await caller.auth.me();

    expect(result?.role).toBe("admin");
  });
});
