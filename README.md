# Krishnamoorthy M — Portfolio Website (Vercel + MongoDB edition)

A responsive portfolio site (HTML, CSS, JavaScript) with a **Vercel
Serverless Functions** backend and a **MongoDB** database, plus an admin
panel for managing Projects, Skills and Messages without touching code.

This is a conversion of the original PHP + MySQL version — **no PHP is
used anywhere**. All backend logic now runs as Node.js serverless
functions under `/api`, and data lives in MongoDB instead of MySQL.

---

## 1. What's in here

```
.
├── index.html              ← the public site
├── css/style.css
├── js/main.js               ← fetches data from /api/*, with offline fallback content
├── assets/
│   └── Krishnamoorthy-M-Resume.pdf   ← placeholder, replace with your real CV
│
├── admin/                  ← admin panel (static pages + JS, session-protected)
│   ├── setup.html           ← open ONCE to create your admin login
│   ├── login.html
│   ├── dashboard.html       ← manage projects, skills, view messages
│   ├── css/admin.css
│   └── js/admin.js
│
├── api/                    ← Vercel Serverless Functions (Node.js)
│   ├── auth/
│   │   ├── setup.js          GET/POST — create the first admin account
│   │   ├── login.js          POST     — log in, sets a session cookie
│   │   ├── logout.js         POST     — clears the session cookie
│   │   └── me.js             GET      — who's currently logged in
│   ├── projects/
│   │   ├── index.js          GET (public) / POST (admin)
│   │   └── [id].js           PUT / DELETE (admin)
│   ├── skills/
│   │   ├── index.js          GET (public) / POST (admin)
│   │   └── [id].js           PUT / DELETE (admin)
│   └── contact/
│       ├── index.js          POST (public) / GET (admin)
│       └── [id].js           DELETE (admin)
│
├── lib/
│   ├── db.js                 shared MongoDB connection (cached for serverless reuse)
│   └── auth.js                JWT session cookie helpers
│
├── database/
│   └── schema.md             MongoDB collection shapes (replaces schema.sql)
│
├── scripts/
│   └── seed.js                optional: populate starter skills/projects
│
├── package.json
├── vercel.json
└── .env.example
```

**Important:** the public site works and looks complete even before you
connect a database — `js/main.js` quietly falls back to built-in sample
data if `/api/*` isn't reachable. Once MongoDB is wired up, it switches
to live data automatically with no code changes.

---

## 2. How auth works now

The original PHP version used `$_SESSION`. Vercel serverless functions
are stateless, so admin sessions are now a signed **JWT stored in an
httpOnly cookie** (see `lib/auth.js`):

- `/api/auth/login` verifies the username/password (bcrypt) and sets the
  cookie.
- Every admin-only endpoint calls `requireAdmin(req, res)` to check that
  cookie before allowing writes.
- `admin/dashboard.html` calls `/api/auth/me` on load and redirects to
  `login.html` if there's no valid session — there's no server-rendering
  step to gate the page, so this check happens client-side.

---

## 3. Run it locally

You need Node.js 18+ and the [Vercel CLI](https://vercel.com/docs/cli).

```bash
npm install
npm install -g vercel   # if you don't already have it
vercel dev
```

Then open `http://localhost:3000`.

### Database setup

1. Create a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   cluster (or use any MongoDB instance you have).
2. Copy `.env.example` to `.env.local` and fill in:
   - `MONGODB_URI` — your connection string
   - `MONGODB_DB` — database name (defaults to `portfolio`)
   - `JWT_SECRET` — a long random string (see the comment in
     `.env.example` for a one-liner to generate one)
3. Optionally seed starter content:
   ```bash
   npm run seed
   ```
   This mirrors the sample data that used to live in `schema.sql`'s
   `INSERT` statements, so the admin panel isn't empty on first login.
   See `database/schema.md` for the full collection shapes.

### Create your admin login

1. Visit `/admin/setup.html` **once**.
2. Choose a username and password (8+ characters) — this is hashed with
   bcrypt, there's no default password baked into anything.
3. It will refuse to run again once an account exists, so there's
   nothing to delete afterward (unlike the old `setup.php`).
4. Log in at `/admin/login.html` and manage your Projects, Skills and
   incoming contact Messages from the dashboard.

---

## 4. Deploying to Vercel

1. Push this folder to a GitHub/GitLab/Bitbucket repo (or run
   `vercel` directly from this folder).
2. Import the repo in the [Vercel dashboard](https://vercel.com/new), or
   run `vercel --prod` from the CLI.
3. In **Project Settings → Environment Variables**, add:
   - `MONGODB_URI`
   - `MONGODB_DB` (optional)
   - `JWT_SECRET`
4. Deploy. No build step is required — it's a static frontend plus
   `/api` functions, detected automatically.
5. Visit `/admin/setup.html` once on the live site to create your admin
   login.

---

## 5. Personalize the content

Things to replace before publishing:

| Where | What to change |
|---|---|
| `index.html` | Name, role text, bio, stats, experience timeline, testimonials, email/phone, social links |
| `assets/Krishnamoorthy-M-Resume.pdf` | Swap with your real CV (same filename, or update the link in `index.html`) |
| Admin panel → Projects | Replace sample projects with your real work and links |
| Admin panel → Skills | Replace sample skills with your real stack and levels |
| `js/main.js` `FALLBACK_*` arrays | Optional — only shown if the database is unreachable, but worth keeping in sync |

---

## 6. Security notes

- Set a long, random `JWT_SECRET` — never commit it to a public
  repository.
- Passwords are hashed with bcrypt (`bcryptjs`) — never stored in plain
  text.
- Session cookies are httpOnly and marked `secure` in production, so
  Vercel's automatic HTTPS protects them in transit.
- The contact form stores messages in the `messages` collection; check
  the admin dashboard's **Messages** tab regularly.
