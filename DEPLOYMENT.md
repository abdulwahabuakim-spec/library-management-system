# Deployment Guide

The app runs as three pieces: a PostgreSQL database on Neon, the NestJS API on Render, and the React client on Vercel.

| Piece | Service | URL |
|-------|---------|-----|
| Frontend | Vercel | https://library-management-system-xi-ashen.vercel.app |
| API | Render | https://library-management-system-nggk.onrender.com |
| Database | Neon (PostgreSQL) | private |

## 1. Database (Neon)

1. Create a free project at neon.tech.
2. Copy the **direct** connection string (turn connection pooling off). It looks like `postgresql://user:password@host/dbname?sslmode=require`.
3. Keep it private. It goes only into Render's environment variables and your local `api/.env`, never into git.

The Prisma schema uses the `postgresql` provider. Migrations live in `api/prisma/migrations` and are applied on every deploy with `prisma migrate deploy`.

## 2. Backend (Render)

Create a **Web Service** from the GitHub repo with these settings:

| Setting | Value |
|---------|-------|
| Root Directory | `api` |
| Runtime | Node |
| Build Command | `npm install --include=dev && npx prisma generate && npm run build` |
| Start Command | `npx prisma migrate deploy && npm run start:prod` |
| Health Check Path | `/books` |
| Instance type | Free |

Environment variables (Environment tab, not Secret Files):

| Key | Value |
|-----|-------|
| `DATABASE_URL` | the Neon connection string |
| `JWT_SECRET` | a long random string |

Render sets `PORT` itself (10000). The app reads `process.env.PORT`, and the build uses `tsconfig.build.json`, so the compiled entry point is `dist/main.js`.

Free instances sleep after about 15 minutes without traffic. The first request afterwards takes up to a minute while the service starts again. The frontend shows a "Waking up the server" message while it waits.

## 3. Frontend (Vercel)

1. Import the GitHub repo into Vercel.
2. Set **Root Directory** to `client` and the framework preset to **Vite**.
3. The API address is set in `client/.env.production`:

~~~
VITE_API_URL=https://library-management-system-nggk.onrender.com
~~~

Vite bakes this value in at build time, so it must exist before the build. Changing it means redeploying.

4. `client/vercel.json` rewrites every route to `index.html`, so refreshing a page such as `/reading-list` does not return a 404:

~~~json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
~~~

Every push to `main` redeploys the frontend automatically.

## Problems We Hit and How We Fixed Them

| Problem | Cause | Fix |
|---------|-------|-----|
| Vercel built the wrong project | The repo also contains an unrelated `web/` folder | Set Root Directory to `client` |
| API would not compile | `prisma/seed.ts` was picked up by the build | Excluded `prisma`, `test` and spec files in `tsconfig.build.json` |
| Build failed: DATABASE_URL missing | Env var not set on Render | Added `DATABASE_URL` in the Environment tab |
| Start command not found | Typo in the start command (`Prisma` instead of `prisma`) | Corrected the command |
| API crashed with "JWT_SECRET is not set" | Variable name or tab wrong | Added `JWT_SECRET` under Environment Variables and redeployed |
| Deploy timed out on health check | Health Check Path pointed at a route that did not respond | Set Health Check Path to `/books` |
| Frontend showed no books | `VITE_API_URL` was not in the build, so the app called localhost | Added `client/.env.production` and redeployed |
| Login token invalid on the live site | Token was signed with a different JWT secret | Registered a fresh account on the live site |
| Page refresh gave 404 | Single-page app routes do not exist on the server | Added `client/vercel.json` rewrite |
| Blank "Loading..." on first visit | Render free instance asleep | Added a "Waking up the server" message after 4 seconds |
| Grader could not see the code | `node_modules`, `dist`, `.env` and `dev.db` were tracked in git | Untracked them and added `api/.gitignore` |

## Release Checklist

- Merge to `main` through a pull request.
- Wait for Render to show **Live** and Vercel to show **Ready**.
- Open `/books` on the API to wake it, then reload the frontend.
- Register, log in, add a book to the reading list, request to borrow, and leave a review.
