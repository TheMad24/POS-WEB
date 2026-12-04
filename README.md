# POS, Stock & E-commerce System

A point-of-sale, stock management and online store for a clothing shop, built with the MERN stack (MongoDB, Express, React, Node).

**Current version:** v0.5 (foundation, authentication, minimal client)
**Next:** v1.0 (core POS: products, variants, barcodes, counter, receipt, daily total)

---

## What is in the project

| Folder | What it is |
|---|---|
| `server/` | Express API. The only part that talks to the database. |
| `pos-client/` | React (Vite) web app for the shop counter. Runs in Chromium. |
| `web-client/` | Reserved for the online store (v2.0). Empty for now. |
| `docs/` | Project plan, foundation rules, permission matrix, notes. |

---

## Requirements

- **Node.js** current LTS (recent enough to support `node --watch` and `--env-file`)
- **MongoDB** installed locally, running as a **replica set** (see below)
- **MongoDB Compass** (optional, to look at the data)
- **Git**

---

## 1. MongoDB setup (Windows, local)

Checkout will use MongoDB transactions, which only work on a replica set. A single-node replica set is enough.

1. Open `mongod.cfg` as Administrator. It is usually at
   `C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg`
2. Add this section (keep the two-space indentation):
   ```yaml
   replication:
     replSetName: rs0
   ```
3. Restart the service: open `services.msc`, find **MongoDB Server**, click Restart.
   Or, in an Administrator terminal: `net stop MongoDB` then `net start MongoDB`.
4. In Compass, connect and open the **MongoSH** shell, then run once:
   ```
   rs.initiate()
   ```
5. Check with `rs.status()`: your node should be `PRIMARY`.

> After reinstalling Windows, this is the step that is easy to forget. Redo it.

---

## 2. First-time setup

### Server

```bash
cd server
npm install
```

Copy the example env file and fill it in:

```bash
copy .env.example .env
```

Generate two **different** secrets (run the command twice) and paste one into each JWT variable:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`server/.env`:

```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/pos_dev?replicaSet=rs0
CLIENT_ORIGIN=http://localhost:5173
JWT_ACCESS_SECRET=<first secret, at least 32 characters>
JWT_REFRESH_SECRET=<second secret, different from the first>
ACCESS_TTL_MIN=15
REFRESH_TTL_DAYS=7
```

Notes:
- `CLIENT_ORIGIN` must match the client URL exactly, with no trailing slash.
- Never commit `.env`. It is already in `.gitignore`.

### Client

```bash
cd pos-client
npm install
copy .env.example .env
```

`pos-client/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

Vite only reads `.env` at startup, so restart the dev server after changing it.

---

## 3. Seed the database

Creates development users. It **wipes the users collection first** and refuses to run when `NODE_ENV=production`.

```bash
cd server
npm run seed
```

### Test accounts (development only)

| Username | Password | Roles |
|---|---|---|
| `admin` | `Admin12345` | admin |
| `sales1` | `Sales12345` | salesman |
| `sales2` | `Sales12345` | salesman, ecomSalesman |

These passwords are for local development only. The real shop's first admin is created differently.

---

## 4. Run it

Use two terminals.

```bash
# Terminal 1: API
cd server
npm run dev

# Terminal 2: client
cd pos-client
npm run dev
```

| What | URL |
|---|---|
| API health check | http://localhost:5000/api/health |
| POS client | http://localhost:5173 |

The health route should return:

```json
{"success":true,"data":{"status":"ok"}}
```

---

## Scripts

### `server`

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API with auto-restart on save, loading `.env` |
| `npm start` | Starts the API without watch (production style) |
| `npm run seed` | Resets and seeds development users |

### `pos-client`

| Command | What it does |
|---|---|
| `npm run dev` | Starts the Vite dev server |
| `npm run build` | Builds the client for production |
| `npm run lint` | Runs ESLint |

---

## Project structure

```
POS/
  docs/
    rules.md                  foundation rules and permission matrix
  server/
    .env.example
    src/
      config/                 env.js, db.js, roles.js
      controllers/            read the request, call a service, send the response
      middleware/             authenticate, authorize, validate, rateLimit, errorHandler
      models/                 User, AuditLog
      routes/                 route groups, all mounted under /api
      scripts/                seed.js
      services/               business logic (auth for now)
      utils/                  AppError, logger, password, tokens
      validators/             request schemas
      app.js                  builds the Express app (never listens)
      server.js               connects to the DB, then listens
  pos-client/
    .env.example
    src/
      auth/                   authContext.js, useAuth.js, AuthProvider.jsx, ProtectedRoute.jsx
      lib/                    api.js (central API layer with silent token refresh)
      pages/                  Login, Home, AdminOnly (temporary)
      App.jsx
      main.jsx
  web-client/                 reserved for v2.0
```

---

## How authentication works

- Login sets two **httpOnly cookies**: a short-lived access token (15 min) and a longer-lived refresh token (7 days, sent only to `/api/auth`).
- Every protected request checks the database: the user exists, is active, and the token version matches.
- Increasing a user's `tokenVersion`, or setting `active: false`, cuts off all of their sessions immediately.
- The client's API layer retries a failed request once after calling `/api/auth/refresh`. If the refresh fails, the user is sent to the login page.
- Roles are enforced on the server. The client only hides screens.
- Failed logins are rate-limited (10 failures per 15 minutes per IP). The counter is in memory, so restarting the server resets it.

### Auth endpoints

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/login` | Rate-limited, validated body |
| POST | `/api/auth/refresh` | Uses the refresh cookie |
| POST | `/api/auth/logout` | Clears cookies |
| POST | `/api/auth/logout-all` | Requires login, invalidates all sessions |
| GET | `/api/auth/me` | Requires login |

### Response format

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "error": { "code": "NOT_FOUND", "message": "Route not found", "details": null } }
```

---

## Foundation rules

Full list in `docs/rules.md`. The essentials:

1. Money is stored as integers in the smallest currency unit, never floats.
2. Dates are stored in UTC.
3. Nothing important is hard-deleted. Use an `active` flag.
4. Sales are never edited. Mistakes are fixed with returns or voids.
5. Stock is never edited directly, only through stock movements.
6. Permissions are enforced on the server.

---

## Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Server refuses to start with an env error | A required variable is missing or invalid in `server/.env`. Read the message, it names the variable. |
| `ECONNREFUSED` or connection hangs | MongoDB service is not running, or `replicaSet=rs0` is in the URI but `rs.initiate()` was never run. |
| CORS error in the browser console | `CLIENT_ORIGIN` must be exactly `http://localhost:5173`. Restart the server after changing it. |
| Logged out on page refresh | Cookies are not being sent. Check `withCredentials: true` in `pos-client/src/lib/api.js` and look for `access_token` and `refresh_token` in DevTools, Application, Cookies. |
| 401 right after login | The two JWT secrets are identical, or the server was not restarted after editing `.env`. |
| Locked out of login while testing | Restart the server to reset the rate limiter. |
| Logged out after running `npm run seed` | Expected. The seed recreates users, so old cookies are invalid. Log in again. |
| Blank white page | Open the browser Console and read the first red error, usually a wrong import path. |
| Two files differing only by letter case | Windows treats `authContext.js` and `AuthContext.js` as the same file, but tools do not. Keep names distinct. |
| `req.validated` is undefined | The route is missing `validate({ ... })`. |
| `Cannot find module` on the server | Relative imports need the `.js` extension. |

The two red `GET /api/auth/me 401` lines in the browser console when logged out are normal.

---

## Roadmap

| Stage | Goal |
|---|---|
| v0.5 | Foundation: skeleton, auth, roles, minimal client (this version) |
| v1.0 | Core POS: categories, products, variants, barcodes, stock view, counter, cash payment, receipt, daily total |
| v1.1 | Stock done right: movements ledger, merchants, purchase entries, adjustments, alerts, inventory counts |
| v1.2 | Printing: receipts and barcode labels |
| v1.3 | Money: shifts, daily register, expenses, discounts, returns and exchanges |
| v1.4 | Customers and debts |
| v1.5 | Staff: commissions, payroll, audit log |
| v1.6 | Reliability: backups, offline queue, monitoring |
| v2.0 | E-commerce site and order handling |
| v2.x | Receipt scanning, AI agents, analytics |

---

## Git

- Branch `main`, plus short-lived feature branches.
- Small, frequent commits.
- Tag releases, for example `git tag v0.5`.
- Never commit `.env` or `node_modules`.