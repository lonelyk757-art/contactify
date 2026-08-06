import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  createContact,
  getAllContacts,
  updateContact,
  deleteContact,
  getConfigValue,
  setConfigValue,
  getContactCount,
} from "./db";
import { generateVCF, getVCFFilename } from "./vcf";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  contacts: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Name is required"),
          phoneNumber: z.string().min(1, "Phone number is required"),
        })
      )
      .mutation(async ({ input }) => {
        await createContact(input.name, input.phoneNumber);
        const count = await getContactCount();
        return { success: true, totalContacts: count };
      }),

    getProgress: publicProcedure.query(async () => {
      const count = await getContactCount();
      const targetStr = await getConfigValue("targetCount");
      const target = targetStr ? parseInt(targetStr, 10) : 300;
      const percentage = Math.round((count / target) * 100);
      return { current: count, target, percentage };
    }),

    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await getAllContacts();
    }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1),
          phoneNumber: z.string().min(1),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await updateContact(input.id, input.name, input.phoneNumber);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await deleteContact(input.id);
        return { success: true };
      }),

    generateVCF: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const allContacts = await getAllContacts();
      const vcfContent = generateVCF(allContacts);
      const filename = getVCFFilename();
      return { vcfContent, filename };
    }),
  }),

  config: router({
    getTargetCount: publicProcedure.query(async () => {
      const value = await getConfigValue("targetCount");
      return { targetCount: value ? parseInt(value, 10) : 300 };
    }),

    setTargetCount: protectedProcedure
      .input(z.object({ targetCount: z.number().min(1) }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await setConfigValue("targetCount", input.targetCount.toString());
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
