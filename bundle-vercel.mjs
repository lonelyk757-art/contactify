import { build } from "esbuild";

console.log("Building Vercel serverless functions...");

// 1. Bundle tRPC handler
await build({
  entryPoints: ["./server/vercelApp.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  packages: "external",
  outfile: "./api/trpc/[...path].js",
  sourcemap: false,
  banner: { js: "// Bundled CONTACTIFY Supabase tRPC handler\n" },
});
console.log("✓ Bundled api/trpc/[...path].js");

// 2. Bundle OAuth / auth callback handler
await build({
  entryPoints: ["./server/vercelOAuthApp.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  packages: "external",
  outfile: "./api/oauth/callback.js",
  sourcemap: false,
  banner: { js: "// Bundled CONTACTIFY OAuth handler\n" },
});
console.log("✓ Bundled api/oauth/callback.js");

console.log("All Vercel serverless bundles successfully regenerated!");
