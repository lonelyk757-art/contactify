import express from "express";
import { registerOAuthRoutes } from "./_core/oauth";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ limit: "1mb", extended: true }));
registerOAuthRoutes(app);

export function createVercelOAuthApp() {
  return app;
}

export default app;
