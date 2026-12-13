# Viraz

Multi-vendor e-commerce for Bangladesh. Next.js 16 (App Router, JavaScript), Tailwind CSS 4, Prisma 6 (PostgreSQL on Neon), Cloudinary, Vercel.

## Setup (first time)

1. `npm install` (runs `prisma generate` automatically)
2. Copy `.env.example` to `.env` and fill in the values (Neon URLs, `AUTH_SECRET`, `SUPER_ADMIN_*`)
3. `npx prisma migrate dev --name init` (creates all tables)
4. `npm run db:seed` (default settings + the first Super Admin; safe to run again)
5. `npm run dev` then open http://localhost:3000

## Updating to a newer zip (keep your data)

1. Unzip the new zip **over your existing project folder** (replace files). Do not delete the folder, so `.env`, `node_modules` and `prisma/migrations` stay.
2. `npm install`
3. If the release notes say the database changed, run the migration command they give (example: `npx prisma migrate dev --name add_password_reset_request`). Existing data is kept.
4. `npm run dev`

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | start dev server |
| `npm run build` | `prisma generate` + production build |
| `npm run db:migrate` | create/apply a migration in development |
| `npm run db:deploy` | apply migrations in production (run once after deploying) |
| `npm run db:seed` | seed settings and Super Admin (safe to run again) |
| `npm run db:seed:locations` | OPTIONAL: add a few sample locations for testing signup |
| `npm run db:studio` | open Prisma Studio |

## Roles and URLs

| Role | Dashboard |
| --- | --- |
| Super Admin, Admin | `/admin` (settings, locations, delivery charges, payment accounts, password resets; admins: Super Admin only) |
| Vendor | `/vendor` |
| Delivery Man | `/delivery` |
| Customer | `/account` |

Public pages: `/`, `/login`, `/signup`, `/forgot-password`.

## Deploy on Vercel

Add every key from `.env.example` in Project Settings > Environment Variables, deploy, then run `npm run db:deploy` once against the production database.
