# SAVOR — The Table Story

SAVOR is a restaurant website with a customer reservation flow and a password-protected admin panel. It uses React, TypeScript, TanStack Start, Tailwind CSS, Drizzle ORM, and Neon PostgreSQL.

## Requirements

- Node.js 22
- npm
- A Neon PostgreSQL database for reservations and rate limits

## Local setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a local `.env` file with the environment variable names listed below. Keep all values private; `.env` is ignored by Git.
3. Create the database tables using the migration and SQL instructions below.
4. From the project root, run the admin setup helper to create a new password hash and session secret:

   ```sh
   node scripts/set-admin-secrets.mjs
   node scripts/check-admin-env.mjs
   ```

   The checker reports whether values are present; it does not print their values.

5. Start the development server:

   ```sh
   npm run dev
   ```

## Environment variable names

Set these variable names in the appropriate local or Cloudflare environment. This README intentionally contains no values.

- `DATABASE_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_SESSION_SECRET`

The local admin setup helper writes the password hash and session secret to `.env`. It also creates an ignored `.env.backup.local` copy. It handles the special `$` escaping required for hashes in `.env`; Cloudflare secrets and `.dev.vars` use raw values without backslashes.

## Database setup

The Drizzle schema is in `src/server/db/schema.ts`. Apply the migration in `drizzle/` to create the `reservation_status` enum and `reservations` table. The application also requires the rate-limit table. In the Neon SQL Editor, run:

```sql
CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  count integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now()
);
```

Do not use `drizzle-kit push` against production.

## Useful scripts

```sh
npm run dev          # Start the Vite development server
npx tsc --noEmit     # Type-check the project
npm run lint         # Run ESLint
npm test             # Run unit tests
npm run build:check  # Build the production Worker and static assets
npm run preview      # Build and start Wrangler locally; requires your .dev.vars
npm run deploy       # Build and deploy with Wrangler
```

## Cloudflare deployment

1. Log in with `npx wrangler login`.
2. Add each production variable using `npx wrangler secret put NAME`; enter its value only at Wrangler's prompt.
3. Deploy with `npm run deploy`.

Do not commit `.env`, `.dev.vars`, or `*.local` files. Use a new strong admin password and session secret for production.

## Resetting the admin password

- **Local:** Run `node scripts/set-admin-secrets.mjs` from the project root and choose a new password. The helper updates the local hash and session secret.
- **Cloudflare:** Generate a new password hash locally, then update `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` with `npx wrangler secret put NAME`. Enter raw values at the prompts; do not include `.env` backslashes.
