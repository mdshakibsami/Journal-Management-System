# Journal Management System

Full-stack journal publishing platform for the **Journal of Nazrul University**. It provides a public journal website and an authenticated editorial workflow covering manuscript submission, peer review, revision, acceptance, proof handling, issue assignment, and publication.

## Architecture

| Layer | Technology | Location |
|---|---|---|
| Client | React 19, Vite 7, React Router 7, Tailwind CSS 4, DaisyUI 5, Axios | `client/` |
| API | Node.js, Express 5, Mongoose 8, JWT, Zod, Pino, Helmet | `server/` |
| Database | MongoDB with replica-set transactions | `MONGO_URI` |
| Files | Cloudinary for new uploads; legacy local uploads served from `server/uploads/` | Cloudinary / `server/uploads/` |
| Email | Nodemailer, gated by environment configuration | `server/src/utils/emailClient.js` |

The client is a single-page application. The server exposes REST endpoints under `/api/v1` with modules for `auth`, `profile`, `article`, `admin`, and `settings`.

### Key production behavior

- JWT access and refresh tokens are stored in HTTP-only cookies. Refresh tokens and password-reset/verification tokens are stored as SHA-256 hashes.
- State-changing requests using auth cookies require an allowed `Origin` or `Referer` matching `FRONTEND_URL`.
- Login, registration, forgot-password, and the global API are rate-limited.
- Critical request bodies are validated with Zod.
- Article publishing and user/article deletion use MongoDB transactions. The MongoDB deployment must support transactions (Atlas or a replica set).
- Review records are versioned per manuscript version, and revised articles can re-enter the review workflow.
- Review reminders run only when `ENABLE_REVIEW_REMINDERS=true`.
- Real email sending runs only when `ENABLE_EMAIL_DELIVERY=true` and SMTP variables are present. When email delivery is enabled, new accounts start unverified and receive a verification link.

## Local setup

### Prerequisites

- Node.js 22+
- npm 10+
- MongoDB replica set (local Docker replica set or MongoDB Atlas)
- Optional: Cloudinary account for uploads, Google reCAPTCHA keys, SMTP account

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

Server: copy `server/.env.example` to `server/.env` and fill in values.

Required server variables:

| Variable | Purpose |
|---|---|
| `PORT` | API port, default `3000` |
| `NODE_ENV` | `development`, `test`, or `production` |
| `FRONTEND_URL` | Allowed client origin for CORS and Origin validation |
| `BASE_URL` | Public API base URL used in email links |
| `MONGO_URI`, `DB_NAME` | MongoDB connection and database name |
| `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRY` | Access JWT signing and lifetime |
| `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRY` | Refresh JWT signing and lifetime |
| `ACCESS_TOKEN_COOKIE_MAX_AGE`, `REFRESH_TOKEN_COOKIE_MAX_AGE` | Cookie lifetimes in milliseconds |
| `RECAPTCHA_SECRET_KEY` | Server-side reCAPTCHA verification |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary uploads |
| `RESET_PASSWORD_TOKEN_EXPIRE_MINUTES`, `RESET_VERIFY_PROFILE_TOKEN_EXPIRE_MINUTES` | Token lifetimes |

Optional server variables:

| Variable | Default / behavior |
|---|---|
| `ENABLE_EMAIL_DELIVERY` | Set to `true` plus SMTP vars to send real email |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | Nodemailer SMTP configuration |
| `ENABLE_REVIEW_REMINDERS` | Set to `true` to schedule the 09:00 review reminder job |
| `LOG_LEVEL` | Pino log level; defaults to `info` (`silent` in tests) |
| `REDIS_URL` | Optional Redis connection URL for shared rate limiting across API instances |

Client: copy `client/.env.example` to `client/.env`.

Required client variables:

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API base URL, e.g. `http://localhost:3000/api/v1` |
| `VITE_API_BACKEND_URL` | Backend origin for legacy uploads |
| `VITE_RECAPTCHA_SITE_KEY` | Google reCAPTCHA site key |

### 3. Start the application

```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

For transactions locally, run MongoDB as a replica set. A simple single-node replica set can be started with Docker, for example:

```bash
docker run -d --name jms-mongo-rs -p 27017:27017 mongo:7 --replSet rs0
docker exec jms-mongo-rs mongosh --eval "rs.initiate()"
```

Then set `MONGO_URI=mongodb://127.0.0.1:27017/?replicaSet=rs0`.

## Available scripts

### Client (`client/`)

| Script | Purpose |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Create production build in `client/dist` |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest + React Testing Library component tests |
| `npm run test:e2e` | Run Playwright headless E2E suite (desktop + mobile) |
| `npm run preview` | Preview production build |

### Server (`server/`)

| Script | Purpose |
|---|---|
| `npm run dev` | Start API with nodemon |
| `npm start` | Start API with Node |
| `npm run check` | Syntax-check every file under `server/src` |
| `npm test` | Run integration tests with `node:test`, Supertest, and `mongodb-memory-server` |

The first test run downloads the MongoDB binary used by `mongodb-memory-server`; later runs use the cache.

## Testing

Backend integration tests cover:

- Registration validation, duplicate handling, and weak-password rejection
- Login, hashed refresh-token storage, banned/inactive rejection, password reset token hashing
- Forgot-password CAPTCHA requirement
- Origin validation on cookie-authenticated mutations
- Admin route authorization
- Full article lifecycle: submit → assign reviewer → review → revision → resubmit → re-review → accept → publish

Tests run against an in-memory single-node MongoDB replica set so transactions are exercised.

### Client component and browser E2E tests

- In `client/`, `npm test` runs focused Vitest + React Testing Library tests.
- In `client/`, `npm run test:e2e` runs Playwright specs for public pages, authentication, RBAC, the full manuscript lifecycle, admin/settings/CFP flows, concurrency, and rapid double-click stress.
- E2E specs create isolated `e2e_*` users and `[E2E]` articles/issues, then restore the baseline MongoDB documents, settings, and uploaded files in global teardown.
- Start the API against the local MongoDB replica set and Vite client before running E2E. Because the heavy suite issues more than 300 API requests in a few minutes, start the local API with `E2E_DISABLE_RATE_LIMIT=true` for the stress run (default behavior is unchanged when the variable is unset). For example: `cd server && E2E_DISABLE_RATE_LIMIT=true node src/server.js`.

## Deployment

### Render Blueprint

`render.yaml` defines both services:

- `jms-client` (static site): root directory `client`, build command `npm ci && npm run build`, publish directory `dist`, with SPA rewrites to `/index.html`
- `jms-server` (web service): root directory `server`, build command `npm ci`, start command `npm start`

Set `VITE_API_BASE_URL`, `VITE_API_BACKEND_URL`, and `VITE_RECAPTCHA_SITE_KEY` for `jms-client` in the Render dashboard.

### Server — Render

- Root directory: `server`
- Build command: `npm ci`
- Start command: `npm start`
- Health/root endpoint: `/`
- Set all required server environment variables, including `FRONTEND_URL` matching the deployed client URL and `BASE_URL` matching the Render service URL
- Use MongoDB Atlas or another replica-set-capable MongoDB provider for transactions
- Set `NODE_ENV=production`; the server trusts one reverse proxy hop in production
- Configure Cloudinary and SMTP credentials; leave `ENABLE_EMAIL_DELIVERY=false` if email is not configured yet
- Do not commit `.env` files or uploaded user documents

## Security notes

- Rotate any credentials that were ever committed or shared previously.
- Cookie-authenticated browser mutations require the configured frontend origin. API clients using only `Authorization: Bearer` tokens are not subject to the cookie-origin check.
- Rate limits use the in-memory store by default; set `REDIS_URL` to use the optional shared Redis store across horizontally scaled API instances. If Redis is unavailable at startup, the server logs a warning and falls back to memory.
- Uploaded files and environment files should remain untracked in Git.
