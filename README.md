# Viraz

Multi-vendor e-commerce for Bangladesh. Next.js 16 (App Router, JavaScript), Tailwind CSS 4, Prisma 6 (PostgreSQL on Neon), Cloudinary, Vercel.

## Setup (first time)

1. `npm install` (runs `prisma generate` automatically)
2. Copy `.env.example` to `.env` and fill in the values (Neon URLs, `AUTH_SECRET`, `SUPER_ADMIN_*`)
3. `npx prisma migrate dev --name init` (creates all tables)
4. `npm run db:seed` (default settings + the first Super Admin; safe to run again)
5. `npm run dev` then open http://localhost:3000

## Cloudinary (pictures)

All pictures (shop logo/banner, NID/trade license, product pictures, banners, category/brand/offer pictures) go to Cloudinary. Pictures are uploaded straight from the browser with a signature made by the server (signed upload). Nothing to turn on in Cloudinary: just put these in `.env` and in Vercel:

```
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

Vendor NID / trade license pictures are uploaded as **private** (authenticated) images. Only the admin gets a signed link to open them.
Product pictures added by CSV (`image_url`) stay on their own link and are not copied to Cloudinary.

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
| Vendor | `/vendor` (apply for a shop, products, offers, shop settings) |
| Delivery Man | `/delivery` |
| Customer | `/account` |

Public pages: `/`, `/login`, `/signup`, `/vendor-register`, `/forgot-password`.

## Deploy on Vercel

Add every key from `.env.example` in Project Settings > Environment Variables, deploy, then run `npm run db:deploy` once against the production database.
