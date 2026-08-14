# 🍿 Movie Night Planner

Create a movie night, add films you're considering, and let everyone vote. Most
votes wins. The creator marks the night completed, which locks voting.

Next.js (App Router) · TypeScript · Tailwind · Prisma · SQLite · Zod · bcrypt

---

## Run it

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npx prisma migrate dev
```

```bash
npm run db:seed
```

```bash
npm run dev
```

Open <http://localhost:3000>. Log in as `ada@example.com` / `password123`
(same password for `grace@example.com` and `linus@example.com`).

Other commands: `npm run build`, `npm start`, `npm run lint`,
`npm run db:reset`, `npm run db:studio`.

---

## How the system works

```
Browser
   │  request carries  Cookie: session=<token>
   ▼
Next.js
   │
   ├── Server Component ──► reads cookie ──► Prisma query ──► sends HTML
   │      (all page reads)                                    with data in it
   │
   └── Client Component ──► user clicks ──► Server Action
          (buttons/forms)                     │  1. who is this?      requireUser()
                                              │  2. is input valid?   Zod
                                              │  3. are they allowed? ownership check
                                              │  4. write             Prisma
                                              │  5. revalidatePath()  → page re-renders
                                              ▼
                                           SQLite
```

There are **no API routes**. Pages read from the database directly; every write
goes through a Server Action. Both run on the server.

**A request, start to finish (voting):** you click Vote → `VoteButton` (client)
calls `castVote()` → the action resolves your session cookie to a user, loads
the movie *with its night*, checks the night isn't completed, upserts your vote
→ `revalidatePath` re-runs the page's Server Component → fresh HTML arrives and
counts update. No JSON, no fetch, no client state.

### Three rules the whole app rests on

1. **One vote per person per night** — enforced by `@@unique([userId, movieNightId])`
   in the database, not by application code. Two simultaneous requests can both
   pass an "already voted?" check before either writes; a unique index has no
   such gap. Changing a vote is one `upsert` against that key.
2. **Every action re-checks permission.** Hiding a button is cosmetic — anyone
   can change a URL or call the action endpoint directly. So `requireUser()` and
   the ownership check run inside the action, every time.
3. **Validation happens on the server.** Browser validation is a convenience;
   Zod in the action is what actually protects the database.

### Who can do what

| Action | Who |
|---|---|
| View a night | any logged-in user |
| Add a movie, vote, change vote | any logged-in user, if the night is `PLANNED` |
| Remove a movie | whoever added it, or the night's creator |
| Edit / delete / complete the night | the creator only |

Asking for someone else's edit page returns **404**, not 403 — so IDs can't be
probed for existence.

---

## The database

```
User ─1:N─► MovieNight ─1:N─► Movie ─1:N─► Vote
  │              │                          ▲
  └──1:N─────────┴────────1:N───────────────┘
```

| Model | Fields |
|---|---|
| `User` | `id`, `name`, `email` (unique), `passwordHash`, `createdAt` |
| `Session` | `id` (the cookie token), `userId`, `expiresAt` |
| `MovieNight` | `title`, `description?`, `date`, `status`, `creatorId`, timestamps |
| `Movie` | `title`, `year?`, `description?`, `posterUrl?`, `movieNightId`, `addedById` |
| `Vote` | `userId`, `movieId`, `movieNightId` — unique on `(userId, movieNightId)` |

`Vote` stores `movieNightId` even though it's derivable from the movie: a SQL
unique constraint can only span columns in one row, and the rule is about the
*night*. The server always reads that value from the movie it loaded, never from
the request, so it can't drift and you can't vote across nights.

Every relation is `onDelete: Cascade`, so deleting a night removes its movies
and votes in one statement.

`status` is a `String` (`"PLANNED"` / `"COMPLETED"`) because SQLite has no enum
type; Zod enforces the two values. On PostgreSQL it would be a real enum.

---

## What each file does

### Configuration

| File | Purpose |
|---|---|
| `prisma/schema.prisma` | The five models. Source of truth for the database and the generated types. |
| `prisma/migrations/` | Generated SQL. Contains the actual `CREATE UNIQUE INDEX` for votes. |
| `prisma/seed.ts` | Wipes and refills the database: 3 users, 3 nights, 14 movies, 6 votes. |
| `prisma.config.ts` | Tells the Prisma CLI where the schema, migrations and seed script live. |
| `next.config.ts` | Marks `better-sqlite3` as a native module; disables image optimisation (poster hosts are unknown ahead of time). |
| `.env` / `.env.example` | `DATABASE_URL`. `.env` is gitignored. |

### `src/lib/` — the shared machinery

| File | Purpose |
|---|---|
| `prisma.ts` | The Prisma client singleton. The `globalThis` guard stops dev hot-reload creating a new connection pool on every save. |
| `auth.ts` | All of authentication: bcrypt hashing, `createSession`/`destroySession`, `getCurrentUser` (cached per request), `requireUser` (redirects to `/login`). |
| `validation.ts` | Every Zod schema in the app — register, login, movie night, movie, vote. |
| `form.ts` | The `FormState` shape actions return, and a helper to convert Zod errors into it. |
| `utils.ts` | Date formatting helpers. |

### `src/actions/` — every write in the app

| File | Exports |
|---|---|
| `auth.ts` | `register` (catches P2002 for duplicate email), `login` (same error message for both failure modes), `logout` |
| `movie-nights.ts` | `createMovieNight`, `updateMovieNight`, `setMovieNightStatus`, `deleteMovieNight` — each gated by `getOwnedMovieNight` |
| `movies.ts` | `addMovie`, `removeMovie` |
| `votes.ts` | `castVote` — the upsert, plus the completed-night check |

### `src/app/` — the routes

| Route | File | What it does |
|---|---|---|
| `/` | `page.tsx` | Landing page; redirects to `/dashboard` if signed in |
| `/login` | `(auth)/login/` | `page.tsx` (server shell) + `LoginForm.tsx` (client) |
| `/register` | `(auth)/register/` | Same split |
| `/dashboard` | `dashboard/` | Counts, upcoming, recent, completed. `loading.tsx` is the skeleton |
| `/movie-nights/new` | `movie-nights/new/` | Create form |
| `/movie-nights/[id]` | `[id]/(detail)/` | The main page: details, movies, votes, winner. One query with `_count` gets the vote totals |
| `/movie-nights/[id]/edit` | `[id]/edit/` | `page.tsx` (404s if not yours) + `DangerZone.tsx` (complete / delete) |
| — | `layout.tsx` | Nav + page shell |
| — | `error.tsx`, `not-found.tsx` | Friendly error and 404 pages |
| — | `[id]/not-found.tsx` | "Movie night not found" |

> **`(detail)` is a route group** — parentheses mean it doesn't appear in the
> URL. It exists because a `loading.tsx` also wraps *nested* routes: sitting
> directly in `[id]/`, it wrapped `/edit` too and left that page's buttons
> unhydrated on Next 16.3. Don't flatten this folder.

### `src/components/`

| File | Type | Purpose |
|---|---|---|
| `Nav.tsx` | server | Header; reads the session so there's no logged-out flash |
| `ui.tsx` | server | `Button`, `Card`, `StatusBadge`, `EmptyState`, `FormError`, `FieldError`, input styles |
| `MovieNightCard.tsx` | server | A night summary on the dashboard |
| `MovieCard.tsx` | server | Poster, title, votes, winner badge; hosts the vote and remove buttons |
| `MoviePoster.tsx` | server | The image, or a lettered placeholder when there's no URL |
| `MovieList.tsx` | **client** | Search + sort, filtered in memory over the array the server sent |
| `MovieNightForm.tsx` | **client** | One form for both create and edit; picks the action from its props |
| `AddMovieForm.tsx` | **client** | Collapsible add-movie form; clears itself on success |
| `VoteButton.tsx` | **client** | Vote / "✓ Your vote"; shows server errors inline |
| `RemoveMovieButton.tsx` | **client** | The ✕ on a card, with a confirm |
| `SubmitButton.tsx` | **client** | Any form's pending state, via `useFormStatus` |

Everything is a Server Component unless it needs state or an event handler —
seven client components in total, all small leaves.

---

## Switching to PostgreSQL

1. `schema.prisma`: `provider = "postgresql"`, and restore `status` to an enum.
2. `.env`: point `DATABASE_URL` at Postgres.
3. `src/lib/prisma.ts`: swap `PrismaBetterSqlite3` for `PrismaPg`.
4. Delete `prisma/migrations/` and re-run `npx prisma migrate dev --name init`.

No application code changes — the queries are identical.

---

## Known gaps

No rate limiting on login, no password reset, no tests, and no way to invite
someone to a night other than sending the link.
