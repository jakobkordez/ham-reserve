# ham-reserve

Reservation system for amateur radio special event callsigns. Operators reserve time slots by band and mode, then upload their ADIF logs. Admins manage events, users and who has access to each event.

One [SvelteKit](https://svelte.dev/docs/kit) app serves both the frontend and the API. It deploys to Vercel as serverless functions and stores data in MongoDB Atlas.

## Stack

- SvelteKit 2 + Svelte 5, Tailwind CSS + daisyUI
- API: SvelteKit server routes under `/api`
- MongoDB via Mongoose
- JWT access and refresh tokens; passwords hashed with bcrypt
- Hosted on Vercel (`@sveltejs/adapter-vercel`)

## Getting started

Requires Node.js and **pnpm 12**. The version is pinned in `package.json#packageManager`, so `corepack enable` will set it up.

```bash
pnpm install
cp .env.example .env   # then fill in the values
pnpm dev
```

### Environment variables

| Variable             | Description                                                                  |
| -------------------- | ---------------------------------------------------------------------------- |
| `MONGODB_URI`        | Atlas connection string, including the database name (`.../ham-reserve?...`) |
| `JWT_ACCESS_SECRET`  | Secret for signing access tokens                                             |
| `JWT_ACCESS_EXPIRE`  | Access token lifetime, e.g. `5m`                                             |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens                                            |
| `JWT_REFRESH_EXPIRE` | Refresh token lifetime, e.g. `30d`                                           |

To generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Changing a JWT secret logs everyone out but doesn't affect passwords.

Your IP address must be on the Atlas **Network Access** list.

## Scripts

| Command       | Description                    |
| ------------- | ------------------------------ |
| `pnpm dev`    | Start the dev server           |
| `pnpm check`  | Type-check with `svelte-check` |
| `pnpm lint`   | ESLint + Prettier check        |
| `pnpm format` | Format with Prettier           |
| `pnpm test`   | Run unit tests (Vitest)        |
| `pnpm build`  | Production build               |

When building locally on Node newer than 22, the Vercel adapter refuses to pick a runtime. Use `VERCEL=1 pnpm build` to build as Vercel does.

## Deployment

The project is linked to Vercel. To deploy:

```bash
vercel --prod
```

Set the environment variables above in the Vercel project (Settings → Environment Variables). Because Vercel has no fixed IP addresses, Atlas Network Access must allow `0.0.0.0/0`.

## Project structure

```
src/
  lib/
    api.ts            # Client-side API wrapper (axios, base URL /api)
    server/           # Server-only code
      db.ts           # Cached Mongoose connection
      models.ts       # User, Event, Reservation schemas
      auth.ts         # JWT issuing/verification, requireUser / requireAdmin
      http.ts         # route() wrapper, error responses, body/param validation
      validation.ts   # zod schemas for request bodies
      reservations.ts # Reservation queries and ADIF log summaries
  routes/
    api/              # API endpoints (+server.ts)
    ...               # Pages
```

### API

Every endpoint is a `+server.ts` file under `src/routes/api`, and its folder path is its URL. Each handler is wrapped in `route()`, which connects to the database, returns the result as JSON and turns thrown `HttpError`s into `{ statusCode, message, error }` responses.

Protected endpoints call `requireUser(request)` or `requireAdmin(request)`, which check the `Authorization: Bearer <accessToken>` header.

| Area         | Endpoints                                                                                                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth         | `POST auth/login`, `GET auth/refresh` (refresh token), `GET auth/logout`, `PATCH auth/password`                                                                                                                                     |
| Users        | `GET/PATCH users/me`, `GET users/me/reservations`, admin: `GET/POST users`, `GET/PATCH/DELETE users/:id`, `PATCH users/:id/password`, `GET users/:id/reservations`, `GET users/search/:username`, `POST users/many`                 |
| Events       | `GET events` (current, public), `GET events/:id` (public), `GET events/private`, admin: `POST events`, `GET events/all`, `PATCH/DELETE events/:id`, `GET events/:id/grant/:userId`, `GET events/:id/revoke/:userId`                 |
| Reservations | `GET events/:id/reservations` (public), `POST events/:id/reservations`, `GET/PATCH reservations/:id`, `PATCH reservations/:id/cancel`, `GET/POST reservations/:id/log`, `POST reservations/merge`, admin: `DELETE reservations/:id` |

Deletes are soft: they set `isDeleted: true` and keep the record.

### Data notes

- In the `reservations` collection, `user` and `event` are stored as **id strings**, not ObjectIds, and the schema matches that. Event `access` arrays hold ObjectIds.
- A **merged** reservation (`POST reservations/merge`) lists the time slots it was made from in `slots`. Its `startDateTime`, `endDateTime`, `bands` and `modes` span all of them, so availability checks must go through `reservationSlots()` in `src/lib/util/slots.util.ts`. The reservations merged into it are soft-deleted with `mergedInto` set. Operators merge their own reservations; admins can merge any single operator's.
- No endpoint can create the first admin. Set `roles: ["user", "admin"]` on a user directly in the database.
