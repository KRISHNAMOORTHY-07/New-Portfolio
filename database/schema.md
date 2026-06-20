# MongoDB Schema

This replaces `database/schema.sql` from the original PHP + MySQL version.
MongoDB is schemaless, so there's no file to "import" — collections and
indexes are created automatically the first time a document is written
(and via `scripts/seed.js`, see below). This document just describes the
shape of each collection so the API and admin panel agree on field names.

Database name: `portfolio` (override with the `MONGODB_DB` env var).

---

## `admin_users`
Logins for the admin panel. Created via `/admin/setup.html` (run once).

| Field           | Type     | Notes                                  |
|-----------------|----------|-----------------------------------------|
| `_id`           | ObjectId | auto                                    |
| `username`      | string   | unique                                  |
| `passwordHash`  | string   | bcrypt hash, never store plain text     |
| `createdAt`     | Date     |                                          |

Recommended index: `db.admin_users.createIndex({ username: 1 }, { unique: true })`

---

## `skills`
Powers the "Skills" section on the public site.

| Field        | Type     | Notes                              |
|--------------|----------|-------------------------------------|
| `_id`        | ObjectId | auto                                |
| `category`   | string   | e.g. "Frontend", "Backend"          |
| `name`       | string   | e.g. "JavaScript (ES6+)"            |
| `level`      | number   | 0–100                               |
| `sortOrder`  | number   | display order                       |
| `createdAt`  | Date     |                                      |

Recommended index: `db.skills.createIndex({ sortOrder: 1 })`

---

## `projects`
Powers the "Projects" grid on the public site.
`category` is one of: `web`, `design`, `api` (used for filtering).

| Field        | Type     | Notes                                |
|--------------|----------|----------------------------------------|
| `_id`        | ObjectId | auto                                  |
| `title`      | string   |                                        |
| `description`| string   |                                        |
| `category`   | string   | `web` \| `design` \| `api`            |
| `tags`       | string[] | array, not a comma-separated string   |
| `liveUrl`    | string   | defaults to `'#'`                     |
| `repoUrl`    | string   | defaults to `'#'`                     |
| `featured`   | boolean  |                                        |
| `sortOrder`  | number   | display order                         |
| `createdAt`  | Date     |                                        |

Recommended index: `db.projects.createIndex({ sortOrder: 1 })`

---

## `messages`
Stores contact form submissions.

| Field        | Type     | Notes                  |
|--------------|----------|--------------------------|
| `_id`        | ObjectId | auto                    |
| `name`       | string   |                          |
| `email`      | string   |                          |
| `subject`    | string   | optional                |
| `message`    | string   |                          |
| `isRead`     | boolean  | default `false`         |
| `createdAt`  | Date     |                          |

Recommended index: `db.messages.createIndex({ createdAt: -1 })`

---

## Setting it up

1. Create a free MongoDB Atlas cluster (or use any MongoDB instance).
2. Grab its connection string and set it as `MONGODB_URI` in your Vercel
   project's Environment Variables (see `.env.example`).
3. Optionally run `npm run seed` locally (with `MONGODB_URI` set) to
   populate `skills` and `projects` with the same starter content that
   used to live in `schema.sql`'s `INSERT` statements — see
   `scripts/seed.js`.
4. Visit `/admin/setup.html` once on your deployed site to create your
   admin login (this writes the first document into `admin_users`).
