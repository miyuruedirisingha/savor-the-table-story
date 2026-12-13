# SAVOR – Restaurant Reservation Management System

SAVOR is a full-stack restaurant reservation management system developed as a hands-on learning project. It allows customers to submit table reservations and provides an admin dashboard to manage bookings.

## Features

- Customer reservation form
- Reservation data stored in PostgreSQL
- Secure admin login
- Admin dashboard to view and manage reservations
- Search and filter reservations
- Confirm, cancel, and reject reservations
- Email notification integration using Resend
- Reservation request rate limiting
- Server-side validation

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS |
| Full-stack Framework | TanStack Start |
| Database | Neon PostgreSQL |
| ORM | Drizzle ORM |
| Validation | Zod |
| Email Service | Resend |
| Development & Build | Vite, npm |
| Deployment Platform | Cloudflare Workers |
| Deployment CLI | Wrangler |

## Application Architecture


flowchart TD
    A[Customer] --> B[React Frontend]
    C[Admin] --> B

    B --> D[TanStack Start Server Functions]

    D --> E[Server-side Validation]
    E --> F[Rate Limiting]
    F --> G[Admin Authentication and Authorization]

    G --> H[Drizzle ORM]
    H --> I[(Neon PostgreSQL)]

    G --> J[Resend Email API]
    J --> K[Email Notifications]

    L[Cloudflare Workers] -. Deployment Target .-> D
    M[Wrangler CLI] -. Deployment Tool .-> L


## Local Development Setup

### Prerequisites

- Node.js 22
- npm
- Neon PostgreSQL account
- Resend account (for email notifications)

### Installation

```bash
git clone https://github.com/miyuruedirisingha/savor-the-table-story.git
cd savor-the-table-story
npm install
```

### Environment Variables

Create a `.env` file in the project root.

Configure the following variables:

```env
DATABASE_URL=your_neon_database_url
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD_HASH=your_admin_password_hash
ADMIN_SESSION_SECRET=your_session_secret
RESEND_API_KEY=your_resend_api_key
```

**Security:** Never commit `.env`, API keys, database credentials, or admin secrets to GitHub.

### Database Setup

The project uses Neon PostgreSQL with Drizzle ORM.

Apply the database migration files from the `drizzle/` directory and configure the required rate-limit table using the project's database setup instructions.

### Run Locally

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

## Quality Checks

Run these commands before deployment:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build:check
```

## Deployment

The project is configured for Cloudflare Workers deployment using Wrangler.

```bash
npx wrangler login
npm run deploy
```

Configure production environment secrets in Cloudflare before deployment.

## Email Notification Notes

Resend is integrated for reservation status notifications.

The current Resend testing sender has recipient restrictions. Sending emails to arbitrary customer addresses requires a verified sending domain. The email integration is therefore demonstrated in testing mode.

## DevOps Learning Objectives

This project provides hands-on practice with:

- Environment variable and secret management
- Application build and deployment
- Database connectivity
- Server-side application architecture
- Production configuration
- Type checking, linting, and automated tests
- Cloud deployment using Wrangler

## Demo

- **Demo Video:** Coming soon
- **Architecture Diagram:** Included above

## Project Status

Developed as a practical full-stack and DevOps learning project.