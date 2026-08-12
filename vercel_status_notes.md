# Vercel Production Verification Notes

Date: 2026-08-12

The connected Vercel team is `team_JEkD71YaVKZArCu2vS7tY7Qo` (`lonelyk757-art's projects`). The CONTACTIFY project is `prj_vFnik0zwt0CNsQpZzk2K2AIhtetg`, named `contactify`, with production alias `https://contactify-alpha.vercel.app`.

Before the latest GitHub push, deployment `dpl_EaeN199VCHCgmgngVQ8sYZc9hh85` was READY for commit `364b55416639dba29ffb889fac38a3f24bd32bee` with message `Switch CONTACTIFY to Contact gain Supabase`; it was aliased to `contactify-alpha.vercel.app`. Fetching `https://contactify-alpha.vercel.app/api/trpc/config.get?batch=1&input=...` returned HTTP 200 with `content-type: text/html` and the CONTACTIFY SPA shell, proving the API request was falling through to the SPA rewrite rather than returning tRPC JSON.

The local `vercel.json` routing fix removed the self-rewriting `/api/(.*)` rule. That fix was pushed to the public GitHub repository `https://github.com/lonelyk757-art/contactify` as commit `4a43136ec69c8086d11a35079588c82ac42449e8`, message `Fix Vercel API routing for CONTACTIFY serverless functions`. Vercel created deployment `dpl_5UNEpi9VzHtvQco8CxSyyoSrCiqM` for that commit with temporary URL `https://contactify-20p87r68x-lonelyk757-arts-projects.vercel.app`; at the time of inspection its state was `QUEUED`, target `production`, so the production alias had not yet been confirmed on the new deployment.

The Vercel MCP connector exposes project/deployment inspection and URL fetching, but its available tool list did not include project environment-variable mutation. No Vercel secret value was printed or saved in this note. Required production variable names are `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_PASSWORD`.

## Post-Redeploy Diagnosis

After the user redeployed, Vercel created READY production deployment `dpl_8CqNHuxcGp9ZgFxSEZTbdLmDvCVJ` from commit `4a43136ec69c8086d11a35079588c82ac42449e8`, temporary URL `https://contactify-6dr3teytk-lonelyk757-arts-projects.vercel.app`. Build logs confirm `vite build` completed and `bundle-vercel.mjs` generated both `api/trpc/[...path].js` and `api/oauth/callback.js`, but the API URL still returned the SPA HTML shell.

The current `vercel.json` uses `outputDirectory: dist/public` and a final catch-all rewrite `{ source: "/(.*)", destination: "/index.html" }`. Vercel documentation confirms API routes can be mapped explicitly with custom `routes`, including `{ "src": "/api", "dest": "/my-api.js" }`, and that a catch-all SPA rewrite routes all unmatched requests to `index.html`. The likely production fix is to explicitly route `/api/trpc/*` and `/api/oauth/*` to the root serverless bundles before the SPA fallback, while leaving the API variables configured in Vercel Production.

## Explicit API Routing Deployment

Vercel created production deployment `dpl_9iZd3QNc4J5jKjeJZN9Lq23JXK6o` from commit `523cbffae1bc537feebf5faf9c8042a50826413f` (`Route CONTACTIFY API functions before SPA fallback`). It reached `READY` and is aliased to `https://contactify-alpha.vercel.app` plus the team branch aliases. Deployment URL: `https://contactify-gzdos62ip-lonelyk757-arts-projects.vercel.app`.
