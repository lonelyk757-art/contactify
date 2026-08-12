import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getContacts, addContact, updateContact, deleteContact, getConfig, setConfig } from "./db";
import { generateVCFContent } from "./vcf";

const ADMIN_PASSWORD = "25809631";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => {
      const isAdmin = opts.ctx.req.headers?.cookie?.includes("contactify_admin=true");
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
    list: publicProcedure.query(async () => {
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
        const isAdmin = ctx.req.headers?.cookie?.includes("contactify_admin=true");
        if (!isAdmin) throw new Error("Unauthorized");
        const contact = await updateContact(input.id, input.name, input.phone);
        return { success: true, contact };
      }),
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const isAdmin = ctx.req.headers?.cookie?.includes("contactify_admin=true");
        if (!isAdmin) throw new Error("Unauthorized");
        await deleteContact(input.id);
        return { success: true };
      }),
  }),

  config: router({
    get: publicProcedure.query(async () => {
      const targetStr = await getConfig("target_count", "300");
      const contacts = await getContacts();
      return {
        targetCount: parseInt(targetStr, 10) || 300,
        currentCount: contacts.length,
      };
    }),
    setTarget: publicProcedure
      .input(z.object({ targetCount: z.number().min(1) }))
      .mutation(async ({ input, ctx }) => {
        const isAdmin = ctx.req.headers?.cookie?.includes("contactify_admin=true");
        if (!isAdmin) throw new Error("Unauthorized");
        await setConfig("target_count", input.targetCount.toString());
        return { success: true };
      }),
  }),

  vcf: router({
    generate: publicProcedure.mutation(async ({ ctx }) => {
      const isAdmin = ctx.req.headers?.cookie?.includes("contactify_admin=true");
      if (!isAdmin) throw new Error("Unauthorized");
      const contacts = await getContacts();
      const vcfText = generateVCFContent(contacts);
      return { vcfText, filename: `contacts_${Date.now()}.vcf` };
    }),
  }),
});

export type AppRouter = typeof appRouter;
