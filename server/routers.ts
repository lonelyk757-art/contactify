import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getContacts, addContact, updateContact, deleteContact, getConfig, setConfig, logVisit, getVisitAnalytics } from "./db";
import { generateVCFContent } from "./vcf";

// Product requirement: keep the hidden admin password fixed even if Vercel has a stale env override.
const ADMIN_PASSWORD = "25809631";

function isAdminRequest(req: { headers?: { cookie?: string | string[] } }) {
  const cookie = req.headers?.cookie;
  return Array.isArray(cookie)
    ? cookie.some((value) => value.includes("contactify_admin=true"))
    : Boolean(cookie?.includes("contactify_admin=true"));
}

function requireAdmin(req: { headers?: { cookie?: string | string[] } }) {
  if (!isAdminRequest(req)) throw new Error("Unauthorized");
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => {
        const isAdmin = isAdminRequest(opts.ctx.req);
        if (isAdmin) {
        return {
          id: 999,
          openId: "admin-user",
          name: "Administrator",
          email: "admin@contactify.local",
          loginMethod: "password",
          role: "admin" as const,
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        };
      }
      return null;
    }),
    login: publicProcedure
      .input(z.object({ password: z.string() }))
      .mutation(({ input, ctx }) => {
        if (input.password !== ADMIN_PASSWORD) {
          throw new Error("Invalid admin password");
        }
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("contactify_admin", "true", {
          ...cookieOptions,
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        return { success: true };
      }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      ctx.res.clearCookie("contactify_admin", { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  contacts: router({
    list: publicProcedure.query(async ({ ctx }) => {
      requireAdmin(ctx.req);
      return await getContacts();
    }),
    create: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Name is required"),
          phone: z.string().min(5, "Valid phone number with country code is required"),
        })
      )
      .mutation(async ({ input }) => {
        const contact = await addContact(input.name, input.phone);
        return { success: true, contact };
      }),
    update: publicProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1),
          phone: z.string().min(5),
        })
      )
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx.req);
        const contact = await updateContact(input.id, input.name, input.phone);
        return { success: true, contact };
      }),
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx.req);
        await deleteContact(input.id);
        return { success: true };
      }),
  }),

  config: router({
    get: publicProcedure.query(async () => {
      const targetStr = await getConfig("target_count", "300");
      const whatsappLink = await getConfig("whatsapp_link", "https://chat.whatsapp.com/CxlTaR44h27Aq6Pxdtu6xt?s=cl&p=a&ilr=0");
      const sponsorEnabled = (await getConfig("sponsor_enabled", "false")) === "true";
      const sponsorTitle = await getConfig("sponsor_title", "Featured Partner");
      const sponsorText = await getConfig("sponsor_text", "Promote your brand here and reach thousands of active networkers.");
      const sponsorLink = await getConfig("sponsor_link", "https://chat.whatsapp.com/CxlTaR44h27Aq6Pxdtu6xt?s=cl&p=a&ilr=0");
      const sponsorBadge = await getConfig("sponsor_badge", "Sponsored");
      const contacts = await getContacts();
      return {
        targetCount: parseInt(targetStr, 10) || 300,
        whatsappLink,
        sponsorEnabled,
        sponsorTitle,
        sponsorText,
        sponsorLink,
        sponsorBadge,
        currentCount: contacts.length,
      };
    }),
    setTarget: publicProcedure
      .input(z.object({ targetCount: z.number().min(1) }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx.req);
        await setConfig("target_count", input.targetCount.toString());
        return { success: true };
      }),
    setWhatsappLink: publicProcedure
      .input(z.object({
        whatsappLink: z.string().url("Enter a valid URL").refine(
          (value) => value.startsWith("https://chat.whatsapp.com/"),
          "Use a WhatsApp invite URL"
        ),
      }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx.req);
        await setConfig("whatsapp_link", input.whatsappLink);
        return { success: true };
      }),
    setSponsorConfig: publicProcedure
      .input(z.object({
        sponsorEnabled: z.boolean(),
        sponsorTitle: z.string().min(1),
        sponsorText: z.string().min(1),
        sponsorLink: z.string().url("Enter a valid URL"),
        sponsorBadge: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx.req);
        await setConfig("sponsor_enabled", input.sponsorEnabled ? "true" : "false");
        await setConfig("sponsor_title", input.sponsorTitle);
        await setConfig("sponsor_text", input.sponsorText);
        await setConfig("sponsor_link", input.sponsorLink);
        await setConfig("sponsor_badge", input.sponsorBadge);
        return { success: true };
      }),
  }),

  vcf: router({
    generate: publicProcedure.mutation(async ({ ctx }) => {
      requireAdmin(ctx.req);
      const contacts = await getContacts();
      const vcfText = generateVCFContent(contacts);
      return { vcfText, filename: `contacts_${Date.now()}.vcf` };
    }),
  }),

  security: router({
    logVisit: publicProcedure
      .input(z.object({ path: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const req = ctx.req;
        const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.socket?.remoteAddress || "127.0.0.1";
        const userAgent = req.headers["user-agent"] || "Unknown";
        await logVisit(ip, userAgent, input.path || "/");
        return { success: true };
      }),
    analytics: publicProcedure.query(async ({ ctx }) => {
      requireAdmin(ctx.req);
      return await getVisitAnalytics();
    }),
  }),
});

export type AppRouter = typeof appRouter;
