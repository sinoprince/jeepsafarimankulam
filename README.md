# Mankulam Jeep Safari & Tours

A complete, self-hosted tourism business system for **Mankulam / Munnar** — public website, booking engine, owner CRM, WhatsApp & Instagram concierge bots, and PayU / Razorpay payments.

- **Website:** `https://mankulam.online` (static site) · app: `https://book.mankulam.online`
- **Business line:** `+91 94971 78403`
- **Admin desk:** `https://book.mankulam.online/admin`

Everything runs from one Next.js app and one SQLite database. No SaaS subscriptions or WordPress plugins are required. Payment gateways (PayU or Razorpay) and Meta (WhatsApp/Instagram) are optional while you test — you only pay the gateway’s normal transaction fees when you go live.

---

## What's included

| Area | What it does |
| --- | --- |
| **Public site** | Homepage, experiences collection + detail pages, jeep safari guide, local guides, story, contact, booking, payment, policies, photo credits |
| **Booking engine** | Package/guide selection, live pricing, travel-date validation, 20% advance / full / pay-at-pickup options, booking reference, owner alert |
| **Payments** | PayU hosted checkout (SHA-512 hash + callback verification) or Razorpay Orders API, manual cash/UPI ledger entries, refund marking |
| **CRM** | Dashboard with revenue & pipeline, booking management, lead pipeline, shared website/WhatsApp/Instagram inbox, experiences CRUD, guides CRUD, integration checklist |
| **WhatsApp bot** | Meta WhatsApp Cloud API: menus, package prices, guided booking capture, payment links, human handoff, owner notifications, duplicate-message protection |
| **Instagram bot** | Instagram Messaging API: same concierge in DMs, optional comment auto-reply + private reply |
| **Website chat bot** | On-site concierge widget: same menus, prices, booking capture and human handoff, with no Meta account or monthly fee |
| **SEO** | Metadata templates, canonical URLs, Open Graph, JSON-LD, sitemap, robots, web manifest, favicon |
| **Ops** | Health endpoint, Docker image, persistent volume, first-run seed, security headers, signed admin sessions |

### Tech stack

- Next.js **15.5** (App Router) + React **19**
- TypeScript + Tailwind CSS **4**
- Prisma **6** with SQLite locally and **Cloudflare D1** in production (Workers + OpenNext)
- Zod validation
- PayU hosted checkout (SHA-512) and Razorpay Orders API
- Meta Graph API **v23.0**
- Locally hosted fonts and photographs — the site does not depend on external CDNs at runtime

---

## Quick start (local)

Requirements: Node.js 20+ (22 recommended), npm.

```powershell
# Windows PowerShell — use npm.cmd if npm.ps1 is blocked by execution policy
npm.cmd install
Copy-Item .env.example .env
# edit .env (at minimum ADMIN_PASSWORD and SESSION_SECRET)
npm.cmd run setup     # create SQLite schema + seed experiences and guides
npm.cmd run dev
```

Open:

- Site: <https://book.mankulam.online>
- CRM: <https://book.mankulam.online/admin/login>

The starter login is defined by `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`. **Change the password before the site goes live.**

For a production-mode run locally:

```powershell
npm.cmd run build
npm.cmd run start
```

> If PowerShell refuses to run `npm`, either use `npm.cmd` / `npx.cmd`, or run
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Full Cloudflare build: Next.js (`build:next`) + OpenNext worker into `.open-next/` — this is what the Cloudflare dashboard runs |
| `npm run build:next` | Plain Next.js build only (Prisma generate + `next build`) |
| `npm run build:cf` | Alias of `npm run build` |
| `npm run start` | Serve the production build |
| `npm run setup` | `prisma db push` + idempotent seed |
| `npm run db:push` | Apply schema changes to SQLite |
| `npm run db:seed` | Re-seed packages and guides (safe, upserts by slug/name) |
| `npm run preview` | Build with OpenNext and run in the Workers runtime |
| `npm run deploy` | Build and deploy to Cloudflare Workers |
| `npm run cf:d1:migrate:local` / `:remote` | Apply D1 migrations locally / on Cloudflare |
| `npm run cf:d1:seed:local` / `:remote` | Seed the local / remote D1 database |

### Photos

Photos live in `public/images/`. To shrink newly added JPEG/PNG files (max width 1800 px, quality 80):

```powershell
npm.cmd install   # once, so sharp is available
node scripts/compress-images.mjs
```

The script writes a temporary file, keeps a backup until the swap succeeds, and skips files that are already smaller than the compressed version. It is safe to re-run.

---

## Environment variables

Copy `.env.example` to `.env`. Only the first block is required to run the site and CRM.

| Variable | Required | Notes |
| --- | --- | --- |
| `APP_URL` | Yes in production | Public HTTPS origin, no trailing slash, e.g. `https://mankulam.online` |
| `NEXT_PUBLIC_APP_URL` | Recommended | Same value; used in links and public metadata |
| `DATABASE_URL` | Yes | `file:./dev.db` locally; `file:/data/mankulam.db` in Docker |
| `ADMIN_EMAIL` | Yes | Owner login email |
| `ADMIN_PASSWORD` | Yes | **Change from the starter value.** Long and unique |
| `SESSION_SECRET` | Yes | Random 32+ chars. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_BUSINESS_PHONE` | Optional | Defaults to `+919497178403` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional | Digits only, defaults to `919497178403` |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Optional | Defaults to `hello@mankulam.online` |
| `NEXT_PUBLIC_BUSINESS_ADDRESS` | Optional | Shown in the footer and contact page |
| `NEXT_PUBLIC_ADVANCE_PERCENT` | Optional | Advance percentage, default `20` |
| `PAYU_KEY` | For PayU | Merchant key from the PayU dashboard |
| `PAYU_SALT` | For PayU | Server-only salt; never expose it to the browser |
| `PAYU_ENV` | For PayU | `test` (default) posts to `test.payu.in`; `live` posts to `secure.payu.in` |
| `PAYU_FALLBACK_EMAIL` | Optional | Receipt email when the guest doesn’t provide one |
| `PAYMENT_GATEWAY` | Optional | `payu` or `razorpay`; blank auto-selects PayU, then Razorpay |
| `RAZORPAY_KEY_ID` | For Razorpay | Test key starts with `rzp_test_` |
| `RAZORPAY_KEY_SECRET` | For Razorpay | Server-only secret |
| `RAZORPAY_WEBHOOK_SECRET` | For Razorpay | Secret you set when creating the webhook |
| `WHATSAPP_TOKEN` | For WhatsApp | Cloud API permanent/system-user token |
| `WHATSAPP_PHONE_NUMBER_ID` | For WhatsApp | From WhatsApp → API Setup |
| `WHATSAPP_VERIFY_TOKEN` | For WhatsApp | Any random string; must match Meta webhook config |
| `OWNER_WHATSAPP` | Recommended | Digits only; receives booking/lead/handoff alerts |
| `IG_ACCESS_TOKEN` | For Instagram | Instagram Login long-lived token |
| `IG_USER_ID` | For Instagram | Instagram professional account ID |
| `IG_VERIFY_TOKEN` | For Instagram | Any random string; must match Meta webhook config |
| `META_APP_SECRET` | Required for live webhooks | Verifies `X-Hub-Signature-256`; production webhooks are rejected without it |
| `IG_COMMENT_AUTOREPLY` | Optional | `true` (default) or `false` |
| `META_GRAPH_VERSION` | Optional | Defaults to `v23.0` |

`NEXT_PUBLIC_*` values are inlined during the build. After changing any of them — including the business phone, WhatsApp number, advance percentage or public URL — rebuild and restart (`docker compose up -d --build`, or `npm run build` + `npm run start`).

Security rules:

- Never commit `.env`.
- `APP_URL` and `NEXT_PUBLIC_APP_URL` must be `https://…` in production so the admin cookie is marked `Secure`.
- Rotate `SESSION_SECRET` to invalidate every existing admin session.
- Keep `META_APP_SECRET` set. In production, WhatsApp and Instagram webhooks are **rejected** when it is missing; unsigned webhooks are accepted only in local development.

---

## How the booking + payment flow works

1. Guest picks an experience on `/book` and submits the form.
2. `POST /api/bookings` validates the request, computes the price server-side, creates a **Booking** and a matching **Lead**, and — when Razorpay is the active gateway — creates a Razorpay order.
3. The guest lands on `/pay/{ref}`:
   - **Advance:** pays the configured percentage online; balance at pickup.
   - **Full:** pays the total online.
   - **Pay at pickup:** no online amount due; the booking is a request to confirm.
4. The active gateway handles checkout:
   - **PayU:** `POST /api/payments/payu/initiate` creates a unique transaction and server-side SHA-512 hash, then the browser posts to PayU’s hosted page. PayU returns to `/api/payments/payu/callback`, which verifies the reverse hash and amount before updating the booking.
   - **Razorpay:** checkout returns a signature checked by `POST /api/payments/verify`; the webhook (`POST /api/payments/webhook`) independently reconciles `payment.captured`, `payment.failed` and `order.paid`.
5. Successful payments update the booking to `advance_paid` / `paid`, add a ledger row with the gateway name, and mark the matching lead `won`.

With no gateway keys, the site still records bookings and shows a friendly “pay at pickup / payments being set up” state. The CRM can record cash/UPI payments manually.

Booking references look like `MKL-XXXXXXXX`.

### Which gateway is used?

`PAYMENT_GATEWAY` selects one gateway for the whole app. Leave it blank to use PayU when `PAYU_KEY` + `PAYU_SALT` exist, otherwise Razorpay. Setting `PAYMENT_GATEWAY=payu` without keys deliberately disables online payment rather than silently switching to the other provider. The CRM Settings page shows which gateway is active.

### PayU setup (no plugin required)

This is a Next.js app, so there is no WordPress/WooCommerce plugin to install. PayU is integrated directly through its **hosted checkout** API — only a merchant account and API credentials are needed.

1. Create a PayU India merchant account and complete KYC. Ask PayU to enable **Hosted Checkout** for the account.
2. In the PayU dashboard, open **Developer / Integration → Key & Salt** and copy the **test** key and salt.
3. Add to `.env`:
   ```env
   PAYU_KEY="your-test-key"
   PAYU_SALT="your-test-salt"
   PAYU_ENV="test"
   PAYMENT_GATEWAY="payu"
   ```
4. Restart the app. The return URL is generated automatically as `https://your-domain/api/payments/payu/callback`; it is sent as `surl`/`furl` with every payment, so there is no separate webhook URL to configure. The URL must be public HTTPS — use the Cloudflare tunnel for local PayU tests.
5. Make a test booking, pay through the PayU test checkout, and confirm the CRM booking becomes `advance_paid` or `paid` with a `payu` ledger row.
6. When going live, replace the key and salt with production values and set `PAYU_ENV="live"`.

The callback verifies PayU’s SHA-512 reverse hash, the merchant key, the booking reference and the exact amount before changing any booking. Invalid or tampered callbacks are rejected. Refunds are issued from the PayU dashboard; the CRM’s **Mark refunded** action only updates the local ledger.

### Razorpay setup (optional alternative)

1. Create a Razorpay account and complete KYC.
2. Dashboard → Account & Settings → API Keys → generate **Test** keys first.
3. Put `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` in `.env` and set `PAYMENT_GATEWAY="razorpay"` if both gateways are configured.
4. Dashboard → Settings → Webhooks → add:
   - URL: `https://mankulam.online/api/payments/webhook`
   - Secret: any long random string → `RAZORPAY_WEBHOOK_SECRET`
   - Events: `payment.captured`, `payment.failed`, `order.paid`
5. Test with a Razorpay test card/UPI, confirm the CRM shows the payment.
6. Switch to live keys and update the webhook if needed.

Refunds are issued from the Razorpay dashboard. The CRM’s **Mark refunded** action only updates the local ledger, it does not move money.

---

## WhatsApp bot setup

1. Create a Meta developer app and add the **WhatsApp** product.
2. Add a phone number and copy the **Phone number ID** and a permanent access token.
3. Set `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`, `META_APP_SECRET`, `OWNER_WHATSAPP`.
4. Meta → WhatsApp → Configuration → Webhook:
   - Callback URL: `https://mankulam.online/api/whatsapp/webhook`
   - Verify token: the same value as `WHATSAPP_VERIFY_TOKEN`
   - Subscribe to the **messages** field.
5. Message the business number: `hi`, `1`, `2`, `5`, etc.

The bot handles:

- menus and package/price lists
- guided booking capture (package → date → guests → name → phone)
- booking creation + payment link
- payment/status lookups by `MKL-…` reference
- guide, contact and location questions
- human handoff (`5` / “human”) which pauses the bot and alerts the owner
- duplicate webhook deliveries (message IDs are stored uniquely)

WhatsApp allows free-form replies only inside the 24-hour customer-service window. For follow-ups after that, use an approved message template in the Meta dashboard.

## Instagram bot setup

1. Convert the Instagram account to a professional account and connect it to the Meta app.
2. Use **Instagram API with Instagram Login**, then set `IG_ACCESS_TOKEN` and `IG_USER_ID`.
3. Meta → Instagram → Webhooks:
   - Callback URL: `https://mankulam.online/api/instagram/webhook`
   - Verify token: `IG_VERIFY_TOKEN`
   - Subscribe to `messages` and `comments`.
4. Set `IG_COMMENT_AUTOREPLY=false` if you do not want automatic comment replies.

Instagram DMs share the same conversation engine and CRM inbox as WhatsApp. Instagram tokens expire and may need periodic refresh; app review/permissions are required for accounts you do not own.

## Website chat bot

The public site includes a concierge widget on every page (bottom-right). It needs **no Meta account, no webhook and no monthly fee**.

- It uses the same bot engine as WhatsApp and Instagram: menus, package prices, guided booking capture and human handoff.
- Conversations appear in **CRM → Inbox** with the channel **Website chat**.
- A guest can close the tab and return in the same browser; the thread is restored from `localStorage`.
- When a guest asks for a human, the bot pauses and the thread appears under **Needs human**. Replies sent from the CRM appear in the widget within about 5 seconds.
- Bookings created in the widget appear in **Bookings** with source `website`, and the matching lead is created automatically.

Try it locally: open `https://book.mankulam.online`, click **Ask us anything**, and send `hi`.

Limitations: the thread is tied to the browser session (clearing site data starts a new thread). The endpoint is rate-limited per IP, but it is still public — review new bookings before confirming them.

### Testing webhooks locally

Meta requires a public HTTPS URL. Use a tunnel (Cloudflare Tunnel, ngrok) pointed at port 3000, and put the tunnel URL in `APP_URL` / `NEXT_PUBLIC_APP_URL` while testing. Without Meta credentials, outbound messages are logged to the server console and still saved in the CRM — useful for rehearsing flows.

---

## Owner CRM

Login at `/admin/login`.

| Page | What you can do |
| --- | --- |
| **Dashboard** | Collected revenue, month-to-date, pending bookings, open pipeline, 7-day payment chart, upcoming trips, latest bookings/leads/conversations |
| **Bookings** | Search/filter, view guest and payment details, edit trip details, confirm/complete/cancel, record advance/full/refund, open guest payment page, WhatsApp the guest with a payment link |
| **Leads** | Pipeline stages (new → contacted → quoted → won/lost), create/edit/delete, quick stage changes, WhatsApp/call links, estimated value |
| **Inbox** | WhatsApp + Instagram threads, full message history, reply as the owner (auto-pauses the bot), pause/resume the bot, handoff alerts |
| **Experiences** | Create/edit/hide packages, pricing per person or per jeep, highlights/includes/excludes, image path, featured flag, sort order |
| **Guides** | Add/edit guides, languages, experience, day rate, availability, delete or archive |
| **Feedback** | Review guest reviews, approve to publish, hide/unpublish or delete, filter by status |
| **Settings** | Integration status, copyable webhook URLs, go-live checklist, data counts |

Every protected page and every server action independently calls `requireAdmin()`. Sessions are HMAC-signed, `httpOnly`, expire in 7 days, and login is rate-limited.

### Guest feedback

Guests submit reviews at `/feedback` (or from an experience page, with that trip preselected). Every submission is saved in the CRM first with status **pending** and the owner is notified. Only reviews the owner approves appear on the home page, `/feedback` and the matching experience page; hidden and pending reviews stay private. All four active packages can collect reviews, and each review is linked to its package so the CRM shows which trip it refers to. Package edits made in **Experiences** update the same D1 `Package` record the public site reads, so the site and CRM stay in sync automatically.

The feedback table is created by `migrations/0002_feedback.sql`; apply it with `npm run cf:d1:migrate:local` (or `:remote` in production).

### Data safety

- Locally the SQLite database lives at `prisma/dev.db` (`/data/mankulam.db` in Docker). In production on Cloudflare the data lives in **D1** (`mankulam-db`).
- Back up before upgrades: copy the SQLite file, or export D1 with `wrangler d1 export` (see the Cloudflare section).
- Do not run multiple app replicas against the same SQLite file.
- `npm run db:push` applies schema changes to SQLite; review Prisma’s warnings before accepting data loss.

---

## Deploy to Cloudflare Workers + D1

Production target: **`https://book.mankulam.online`**. The existing static site at
`https://mankulam.online` is a separate deployment and is left untouched.

Cloudflare Workers runs the whole Next.js app (public site, CRM, webhooks) through the
OpenNext adapter, and D1 stores the data. `wrangler.jsonc` holds the bindings;
`.open-next/` is generated at build time.

> The Workers **Paid** plan ($5/month) is recommended. Next.js server rendering
> regularly exceeds the free plan's 10 ms CPU limit per request.

### One-time setup

```powershell
npx.cmd wrangler login
npx.cmd wrangler d1 create mankulam-db
```

Copy the returned `database_id` into `wrangler.jsonc` (replace the all-zero placeholder),
then create the tables and seed content:

```powershell
npm.cmd run cf:d1:migrate:remote
npm.cmd run cf:d1:seed:remote
```

Set the runtime secrets (each command prompts for the value):

```powershell
npx.cmd wrangler secret put APP_URL              # https://book.mankulam.online
npx.cmd wrangler secret put NEXT_PUBLIC_APP_URL   # https://book.mankulam.online
npx.cmd wrangler secret put ADMIN_EMAIL
npx.cmd wrangler secret put ADMIN_PASSWORD
npx.cmd wrangler secret put SESSION_SECRET
# Optional integrations, same variable names as the table above:
# PAYU_KEY, PAYU_SALT, PAYU_ENV, PAYU_FALLBACK_EMAIL, PAYMENT_GATEWAY,
# RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET,
# WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN, OWNER_WHATSAPP,
# IG_ACCESS_TOKEN, IG_USER_ID, IG_VERIFY_TOKEN, META_APP_SECRET
```

`NEXT_PUBLIC_*` values are inlined at build time, so they must also be present in `.env`
(or the shell) when you run the deploy command. `DATABASE_URL` is not used in production;
the D1 binding replaces it.

Deploy:

```powershell
npm.cmd run deploy
```

`wrangler.jsonc` already declares `book.mankulam.online` as a custom domain. Because the
`mankulam.online` zone is on Cloudflare, the DNS record is created automatically on the
first deploy.

### Local development on D1

`npm run dev` picks up the local D1 database through the OpenNext dev hook.

```powershell
Copy-Item .dev.vars.example .dev.vars   # then fill in values
npm.cmd run cf:d1:migrate:local
npm.cmd run cf:d1:seed:local
npm.cmd run dev                        # https://book.mankulam.online
npm.cmd run preview                    # production build in the Workers runtime
```

### Schema changes

```powershell
npx.cmd wrangler d1 migrations create mankulam-db add_something
npx.cmd prisma migrate diff --from-local-d1 --to-schema-datamodel prisma/schema.prisma --script --output migrations\0002_add_something.sql
npm.cmd run cf:d1:migrate:local
npm.cmd run cf:d1:migrate:remote
```

### D1 backups

```powershell
npx.cmd wrangler d1 export mankulam-db --remote --output "mankulam-$(Get-Date -Format yyyy-MM-dd).sql"
```

Keep dated copies off the machine. To restore, import a backup into an empty database with
`npx wrangler d1 execute mankulam-db --remote --file=<backup>.sql`.

### D1 notes

- D1 does not support interactive transactions. The app avoids Prisma transactions and relies on unique indexes for payment idempotency.
- Rate limiting is per Worker isolate (in memory). It slows abuse but is not a global quota.
- `prisma/seed.sql` is generated from `prisma/seed-data.ts` by `npx tsx scripts/generate-seed-sql.ts`, so the SQLite seeder and the D1 seeder stay identical.

---

## Deploy to a VPS with Docker

Requirements: a Linux VPS, a domain pointed at it, ports 80/443 open, Docker + Compose installed.

```bash
git clone <your-repo> /opt/mankulam
cd /opt/mankulam
cp .env.example .env
nano .env
```

Set at least:

```dotenv
APP_URL="https://mankulam.online"
NEXT_PUBLIC_APP_URL="https://mankulam.online"
ADMIN_EMAIL="owner@mankulam.online"
ADMIN_PASSWORD="a-long-unique-password"
SESSION_SECRET="a-random-64-character-string"
```

Then:

```bash
docker compose up -d --build
docker compose logs -f app
```

The first start creates `/data/mankulam.db` inside the `mankulam-data` volume and seeds the experiences and guides. Later starts reuse the existing database and never overwrite CRM edits.

The container binds to `127.0.0.1:3000`; put a reverse proxy in front for HTTPS. Example **Caddy** (`/etc/caddy/Caddyfile`):

```caddy
mankulam.online {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

```bash
sudo systemctl reload caddy
```

Or use Nginx + Certbot. Once HTTPS works:

1. Open `https://mankulam.online/api/health` — expect `{ "ok": true }`.
2. Log in at `/admin/login`, confirm the go-live checklist.
3. Add production gateway credentials (`PAYU_ENV=live` or Razorpay live keys) and the Razorpay/Meta webhook URLs.
4. Send a real test booking and payment.

### Backups

SQLite is a single file. Pause writes before copying it so the snapshot is consistent:

```bash
docker compose stop app
docker cp mankulam:/data/mankulam.db ./mankulam-$(date +%F).db
docker compose start app
```

Keep copies on another machine. Test restoring before you need it. To restore, stop the app, replace `/data/mankulam.db` inside the volume, then start it again.

### Updating

```bash
git pull
docker compose up -d --build
```

Your database is in the named volume, so it survives rebuilds. If the schema changed, the entrypoint runs `prisma db push`; check the logs.

### DNS

Create an `A` record (and `AAAA` if you have IPv6) for `mankulam.online` pointing to the VPS. Optionally add `www` as a CNAME. Wait for DNS to propagate before issuing the TLS certificate.

---

## API surface

| Route | Purpose |
| --- | --- |
| `POST /api/bookings` | Create a booking + lead, optionally a Razorpay order |
| `POST /api/leads` | Contact/enquiry form |
| `POST /api/payments/payu/initiate` | Start PayU hosted checkout with a server-side hash |
| `POST /api/payments/payu/callback` | Verify PayU response hash, amount and booking reference |
| `POST /api/payments/create-order` | Create/refresh a Razorpay order for a booking |
| `POST /api/payments/verify` | Verify Razorpay checkout signature |
| `POST /api/payments/webhook` | Razorpay webhook (signature verified) |
| `GET/POST /api/whatsapp/webhook` | Meta verification + inbound WhatsApp messages |
| `GET/POST /api/instagram/webhook` | Meta verification + inbound Instagram DMs/comments |
| `GET/POST /api/chat` | Public website concierge: load history, send a message, receive bot/human replies |
| `GET /api/health` | Health/uptime check (no auth, no secrets) |

Protected pages are under `/admin`; they are excluded from search engines and from `sitemap.xml`.

---

## Content notes before launch

- **Guest stories on the homepage are sample marketing copy**, not verified reviews. Replace them with real, permissioned guest quotes before publishing, or label the section clearly as illustrative.
- **Seeded guides are sample profiles.** Replace names, bios, languages, rates and photos with your real team, or hide them in **CRM → Guides**.
- **The four packages come from the Mankulam & Munnar itinerary PDF.** Check tariffs (₹7,500 / ₹4,000), durations, meal timings and inclusions against what you actually deliver before publishing. The Malayalam section of the PDF repeats the same four trips in translation. The **Kerala farm visit** (normally ₹100 per person) is shown as free on three packages: Full-Day Mankulam & Anakulam, Half-Day Option A and Munnar–Top Station. The PDF lists the free entry only on the first two, so confirm the Munnar–Top Station inclusion before publishing.
- Photographs are from Wikimedia Commons under **CC BY-SA 4.0**; see `/credits` for photographers, licences and sources. Replace them with your own trip photos when you can.
- Business hours, address, phone, email and the advance percentage come from `.env` / `src/lib/site.ts`. The Instagram link is hardcoded in `src/lib/site.ts`; update it if your handle differs.
- Make sure `hello@mankulam.online` (or whichever address you set) actually receives mail. Publishing a dead address loses enquiries.
- The site has no third-party analytics or ad trackers. Add only what you actually need, and update `/policies#privacy` if you do.

---

## Project map

```
src/
  app/
    (site)/                 public pages (home, experiences, guides, book, pay, policies…)
    admin/
      login/                owner login
      (crm)/                protected dashboard, bookings, leads, inbox, experiences, guides, settings
    api/                    bookings, leads, chat, payments, WhatsApp, Instagram, health
    sitemap.ts robots.ts manifest.ts icon.svg
  components/
    site/                   header, footer, cards, forms, website concierge widget
    admin/                  nav, tables, chat thread, forms
  lib/                      auth, db, bot, meta, payu, razorpay, payment-gateway, money, dates, validation, site config
prisma/
  schema.prisma             data model
  seed-data.ts              sample experiences + guides (shared source)
  seed.ts                   SQLite seeder
  seed.sql                  generated D1 seeder
  dev.db                    local SQLite database (ignored by git)
migrations/                 D1 migrations (generated with prisma migrate diff)
wrangler.jsonc              Cloudflare Workers + D1 configuration
open-next.config.ts         OpenNext Cloudflare adapter configuration
public/images/              optimised photos + credits
scripts/compress-images.mjs image optimisation helper
scripts/generate-seed-sql.ts regenerates prisma/seed.sql from seed-data.ts
Dockerfile docker-compose.yml docker-entrypoint.sh
```

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `npm.ps1 cannot be loaded` | Use `npm.cmd` / `npx.cmd`, or relax the PowerShell execution policy |
| Prisma download fails | Retry with `$env:NODE_OPTIONS="--dns-result-order=ipv4first"` |
| Login loops locally in production mode | Set `APP_URL` to your real `https://` URL in production; the cookie is `Secure` |
| Webhook verification fails | URL must be public HTTPS; verify token must match exactly |
| Bot replies only in the server console | WhatsApp/Instagram credentials are not configured yet (expected in dev) |
| Payment page says payments aren’t enabled | Add `PAYU_KEY` + `PAYU_SALT` (or Razorpay keys), set `PAYMENT_GATEWAY`, and restart |
| PayU says “invalid hash” | Key/salt must match the environment; use `PAYU_ENV=test` with test credentials and `live` with production credentials |
| PayU callback fails | The `surl`/`furl` URL must be public HTTPS and reachable from the guest’s browser |
| `SQLITE_BUSY` | Only one app instance may write to the database |
| Images look stale after replacing files | Clear `.next/cache` and rebuild; Next’s image optimiser caches derivatives |

---

Built for the hills — Mankulam, Munnar, Kerala.
