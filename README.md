# Student Carpool

University-verified carpool platform for students and faculty, starting with COMSATS Lahore.

## Apps

- `apps/api`: Fastify API server
- `apps/mobile`: Expo React Native mobile app
- `apps/admin`: Next.js admin dashboard
- `packages/db`: Prisma schema and database client
- `packages/shared`: Shared schemas, constants, and types

## Local Setup

1. Install Node.js 20+ and pnpm 9+.
2. Copy `.env.example` to `.env`.
3. Start local services:

```bash
docker compose up -d
```

4. Install dependencies:

```bash
pnpm install
```

5. Generate the Prisma client:

```bash
pnpm db:generate
```

6. Run the API:

```bash
pnpm dev:api
```

## MVP Build Order

1. Auth and university email OTP
2. User profile and manual ID verification
3. Driver ride posting
4. Rider search and ride requests
5. Confirmed ride realtime location and chat
6. Ratings, safety reports, and admin tools
