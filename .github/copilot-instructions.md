# Copilot / AI Agent Instructions

Short reference for AI coding agents working on this repo — focused, actionable details so you can be productive immediately.

## Big picture

- Framework: Next.js App Router (app/). Server components by default; client components marked with `"use client"` (see `app/admin/page.tsx`).
- Database: Prisma + SQLite. Schema is in `prisma/schema.prisma`. Prisma client is exposed as a singleton in `lib/prisma.ts` (important — reuse the exported `prisma`).
- Storage: Uploaded images are written to `public/uploads` by the API route `app/api/articles/route.ts`.

## Key files to read first

- `app/layout.tsx` — root layout and site chrome.
- `app/page.tsx` — home list, category filtering, grouping logic.
- `app/admin/page.tsx` — client-side admin UI (FormData POST to `/api/articles`). No auth is implemented here.
- `app/article/[id]/page.tsx` — article detail rendering and navigation logic.
- `app/api/articles/route.ts` — POST/GET for articles (multipart handling + image saving).
- `app/api/articles/[id]/route.ts` — DELETE article endpoint.
- `lib/prisma.ts` — Prisma client initialization pattern (global singleton used in dev to avoid multiple clients).
- `prisma/schema.prisma` and `prisma/migrations/` — model definitions and migrations.

## Data flow & service boundaries (how things travel)

- Admin page (`app/admin/page.tsx`) runs in the browser and posts `multipart/form-data` to `POST /api/articles` with fields: `title`, `category`, `summary`, `content`, `image`.
- `POST /api/articles` (server, `runtime = "nodejs"`) writes image bytes to `public/uploads` and creates a Prisma `Article` row with `imagePath` set to `/uploads/<filename>`.
- Home (`app/page.tsx`) and article pages (`app/article/[id]/page.tsx`) run server-side and query `prisma.article.findMany({ orderBy: { createdAt: 'desc' } })` — results are mapped to include a `number` (1 = newest).
- Deleting uses `DELETE /api/articles/:id` implemented in `app/api/articles/[id]/route.ts`.

## Conventions & patterns specific to this project

- Use the `@/` path alias (see `tsconfig.json` -> `"paths": { "@/*": ["./*"] }`). Import `prisma` as `import { prisma } from "@/lib/prisma"`.
- Server components (async functions returning JSX) directly query Prisma. Client components must call the API routes.
- Image uploads are stored on the filesystem under `public/uploads` and referenced by `imagePath` (URL path) — ensure `public/uploads` exists and is writeable in the runtime environment.
- The admin UI is intentionally unauthenticated — do not publish or expose `/admin` without adding auth.
- Category list is hardcoded in UI (`News, Tech, Lifestyle, Opinion, Sports`) — changing categories requires editing `app/admin/page.tsx` and `app/page.tsx`.

## Developer workflows & commands (bash)

- Run dev server:
  ```bash
  npm run dev
  ```
- Build for production:
  ```bash
  npm run build
  npm run start
  ```
- Lint:
  ```bash
  npm run lint
  ```
- Prisma common tasks:
  - Generate client: `npx prisma generate`
  - Apply dev migration: `npx prisma migrate dev --name <name>` (creates/updates `prisma/migrations`)
  - Apply in prod: `npx prisma migrate deploy`
  - Reset local DB (dangerous): `npx prisma migrate reset`
    Note: `DATABASE_URL` must be set (the project expects SQLite by default). Example for bash: `export DATABASE_URL="file:./dev.db"`.

## API examples (concrete)

- List articles (GET):
  - `GET /api/articles` returns JSON array ordered newest-first. Each item includes `number` computed server-side.
- Create article (POST multipart/form-data): (example using `curl` from bash/Git Bash/WSL)
  ```bash
  curl -v -F "title=Hello" \
    -F "category=News" \
    -F "summary=Short" \
    -F "content=Full content here" \
    -F "image=@/path/to/cover.jpg" \
    http://localhost:3000/api/articles
  ```
  Required form fields: `title`, `category`, `content`, `image`. `summary` is optional.
- Delete article:
  ```bash
  curl -X DELETE http://localhost:3000/api/articles/123
  ```

## Runtime notes & gotchas

- Next.js version: `16.x` (app router semantics apply). Server/client boundaries matter.
- Prisma client pattern: `lib/prisma.ts` uses a global singleton to prevent multiple PrismaClients in dev; prefer importing the exported `prisma` everywhere.
- API routes set `export const runtime = "nodejs"` — they use Node APIs (`fs`, `path`) and write to disk; verify permissions where the app is deployed.
- Uploaded images are not validated beyond file presence — size and content checks are not implemented here.
- There is currently no auth or CSRF protection on the admin endpoints. If adding features, add authentication middleware or protect the `/admin` UI.

## Where to look for more context

- Styling: `app/globals.css` — app-wide classes like `card`, `post-card` are defined there.
- Navigation: `components/MainNav.tsx`.
- DB migrations: `prisma/migrations/` (there is an `init` migration in the repo).

If anything above is unclear or you want more examples (tests, seeding, or a secure admin scaffold), tell me which area to expand and I will update this file.
