import "dotenv/config";
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "./routers";
import { createContext } from "./_core/context";
import { registerOAuthRoutes } from "./_core/oauth";
import { registerStorageProxy } from "./_core/storageProxy";

/**
 * Build the Express application for Vercel's Node.js serverless runtime.
 * The local entrypoint also starts an HTTP listener, but Vercel handlers
 * should export the app without binding a port or serving Vite itself.
 */
export function createVercelApp() {
  const app = express();

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  return app;
}

export type VercelExpressApp = ReturnType<typeof createVercelApp>;

const vercelApp = createVercelApp();

export default vercelApp;
