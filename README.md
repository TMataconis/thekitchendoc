# The Kitchen Doc

A full-stack recipe platform that turned a family's Google Doc cookbook into a searchable web app, with role-based access, AI-assisted recipe entry, and an admin dashboard.

**Live site:** [www.thekitchendoc.com](https://www.thekitchendoc.com)

![The Kitchen Doc homepage, showing recipe categories with cover photos](docs/images/home.jpg)

## Overview

My family's recipes lived in one long Google Doc that was hard to search and harder to cook from. I designed and built The Kitchen Doc to replace it. I wrote a pipeline that parsed the original document into structured data and imported it into PostgreSQL, then built the app around it for browsing, cooking from, and adding to the collection. It now holds more than 500 recipes across 16 categories.

## Features

**Browsing and cooking**
- Browse by category or tag, with recipe variations linked to their parent recipe
- Search titles, ingredients, categories, and tags, with labels showing where each result matched
- Scale servings up or down, with amounts rounded to practical kitchen fractions (½, ⅓, ¾)
- Save favorites, keep private notes on any recipe, and open a print-friendly view

**Creating and managing**
- Paste in plain recipe text and have Claude convert it into an editable, structured recipe
- Create and edit recipes with grouped ingredients, nested steps, tags, and photo uploads
- Manage recipes, users, and access requests from an admin dashboard, with drag-and-drop category ordering

**Accounts and access**
- Sign in with GitHub, Google, or an emailed magic link
- Request a higher role from the profile page, with email notifications for admins and requesters
- Preview the site as another role (admins only)

![Search results for "chicken", labeled by where each recipe matched](docs/images/search.jpg)

## Tech Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions), React 19 |
| Language | JavaScript |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL (Supabase) with Prisma 7 |
| Authentication | NextAuth v5 (Auth.js) with JWT sessions |
| AI | Claude API (Anthropic SDK) |
| Storage and email | Supabase Storage, Resend |
| Testing | Jest 30 |
| Hosting | Vercel |

## Engineering Highlights

- **Validated AI output.** Model responses are parsed, stripped of HTML, and checked against a Zod schema before they reach the form. Nothing is saved until a person reviews it, and refusals, truncated replies, and API failures each show a specific message. See [`parseRecipe.js`](src/app/actions/parseRecipe.js).
- **Layered authorization.** Route protection in [`proxy.js`](src/proxy.js) is backed by role and ownership checks inside the server actions, so contributors can only change their own recipes. Signed-out visitors see a locked preview, and the ingredients and steps are never queried for them.
- **Safe role preview.** Sessions track an admin's real role separately from the role being previewed, so admins can test the site as another role without locking themselves out. See [`auth.js`](src/auth.js).
- **Relational recipe model.** Ingredient groups, nested sub-steps, and variations are modeled as [relations](prisma/schema.prisma) instead of blobs of text, which makes ingredient search and serving scaling possible. Multi-table writes run in transactions.
- **Repeatable data import.** The [import scripts](scripts) separate parsing from loading so the output can be reviewed in between. The database import skips existing recipes and supports dry runs.

## Roles

| Role | Access |
|---|---|
| Visitor | Browse and search, with a locked preview of each recipe |
| Viewer | Full recipes, favorites, private notes, and role requests |
| Contributor | Everything a viewer has, plus creating recipes and managing their own |
| Admin | Everything, including AI parsing, the admin dashboard, and role preview |

## Getting Started

**Requirements:** Node.js 20 and a PostgreSQL database. Image uploads need a public Supabase Storage bucket named `recipe-images`.

```bash
git clone https://github.com/TMataconis/thekitchendoc.git
cd thekitchendoc
npm install
```

Create a `.env.local` file in the project root:

```bash
# Database
DATABASE_URL=                # Pooled connection, used in production
DIRECT_URL=                  # Direct connection, used in development and for migrations

# Authentication
AUTH_SECRET=                 # Generate with: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Services
ANTHROPIC_API_KEY=           # AI recipe parsing
SUPABASE_URL=                # Image storage
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=              # Magic links and notifications
ADMIN_EMAIL=                 # Receives role requests
```

Set up the database and start the app:

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The first account to sign in becomes the admin.

## Testing

```bash
npm test
```

The Jest suite covers the role request API and AI recipe parsing, including permission checks, malformed model output, and API failures. The `test` script expects Node 20.20.2 installed through [nvm](https://github.com/nvm-sh/nvm).

## Project Structure

```
src/
  app/            Pages, API routes, and server actions
  components/     Shared UI components
  lib/            Prisma client
  auth.js         Authentication and session logic
  proxy.js        Route protection
prisma/           Schema, migrations, and seed data
scripts/          Google Doc parsing and import pipeline
__tests__/        Jest tests
```

## Author

Built by Thomas Mataconis · [GitHub](https://github.com/TMataconis)
