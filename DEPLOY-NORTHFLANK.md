# Deploy Mankulam on Northflank

This is the complete runbook for the **Northflank Sandbox** deployment at
`https://book.mankulam.online`. The existing static site at
`https://mankulam.online` is not touched.

The app runs as a single Docker service with a persistent volume for SQLite.
Northflank builds it from GitHub, keeps it always on, and terminates HTTPS.

---

## 1. What you need

- A GitHub account (the repo can be private).
- A Northflank account: <https://app.northflank.com/signup>
- A card for Northflank identity verification. Many Indian cards need
  **international online payments** enabled. Northflank only verifies the card;
  the Sandbox includes up to **$20/month** of resources.
- The PayU **test** Key and Salt (optional for the first deploy).
- Access to the `mankulam.online` DNS records in Cloudflare.

Current costs inside the Sandbox allowance:

| Item | Plan | Approx. cost |
|---|---|---|
| Web service | `nf-compute-50` (0.5 vCPU / 1 GB) | $12/month |
| Volume | 1 GiB | $0.12/month |
| Builds / bandwidth | small site | a few dollars |
| **Total** | | **well under $20/month** |

`nf-compute-20` (0.2 vCPU / 512 MB, about $5.40/month) is cheaper but tight for
Next.js + Prisma. Start with `nf-compute-50`.

---

## 2. Put the code on GitHub

The project folder is not a git repository yet. Run these in PowerShell from
`C:\Users\malay\OneDrive\Documents\mankulam.online`:

```powershell
git init
git config user.name "Mankulam"
git config user.email "hello@mankulam.online"
git add .
git status
```

Before committing, confirm `.env`, `prisma\dev.db`, `node_modules` and `.next`
are **not** listed. They are already in `.gitignore`.

```powershell
git commit -m "Mankulam booking site"
git branch -M main
```

Create a **private** repository on GitHub:

1. Open <https://github.com/new>.
2. Name: `mankulam`.
3. Visibility: **Private**.
4. Do **not** add a README, `.gitignore` or licence.
5. Click **Create repository**.

Connect and push:

```powershell
git remote add origin https://github.com/YOUR-USERNAME/mankulam.git
git push -u origin main
```

A browser window will ask you to sign in to GitHub. After the push, the repo
should contain `Dockerfile`, `docker-entrypoint.sh`, `prisma/`, `src/`,
`public/`, `package.json` and `package-lock.json`.

---

## 3. Create the Northflank project

1. Sign up at <https://app.northflank.com/signup>. Signing in with GitHub is
   easiest because it also connects the repository.
2. If asked to install the Northflank GitHub app, grant access to the
   `mankulam` repository (or all repositories).
3. Add the payment method when prompted. The card is verified; no charge is
   made while you stay inside the $20 Sandbox allowance.
4. Create a project:
   - Name: `mankulam`
   - Region: **Asia South Delhi (`asia-south-delhi`)**
   - Plan: **Sandbox** (free)

The region cannot be changed later. Delhi gives the lowest latency for Munnar
visitors.

---

## 4. Create the service

In the project, click **Create new service** and choose **Combined**
(build + deploy from Git).

### Basic

| Setting | Value |
|---|---|
| Name | `mankulam-web` |
| Repository | `mankulam` |
| Branch | `main` |

### Build

| Setting | Value |
|---|---|
| Build type | **Dockerfile** |
| Dockerfile path | `/Dockerfile` |
| Build context | `/` |

Under **Build arguments**, add these. Next.js bakes `NEXT_PUBLIC_*` values into
the browser bundle at build time, so they must be present here, not only at
runtime.

```text
NEXT_PUBLIC_APP_URL=https://book.mankulam.online
NEXT_PUBLIC_BUSINESS_PHONE=+919497178403
NEXT_PUBLIC_WHATSAPP_NUMBER=919497178403
NEXT_PUBLIC_BUSINESS_EMAIL=hello@mankulam.online
NEXT_PUBLIC_BUSINESS_ADDRESS=Mankulam, Munnar, Idukki, Kerala 685565
NEXT_PUBLIC_ADVANCE_PERCENT=20
```

Leave the build plan at its default unless the build runs out of memory.

### Resources

| Setting | Value |
|---|---|
| Compute plan | `nf-compute-50` (0.5 vCPU / 1 GB) |
| Instances | `1` |

Do not add replicas. SQLite must run as a single instance.

### Networking

| Setting | Value |
|---|---|
| Port | `3000` |
| Protocol | `HTTP` |
| Public | **Enabled** |
| Health check | HTTP `GET /api/health`, port `3000` |
| Initial delay | `90` seconds |
| Interval | `30` seconds |
| Timeout | `5` seconds |
| Failure threshold | `3` |

The `90` second delay gives the entrypoint time to apply the schema and seed a
fresh database before the first health check.

### Volume

Open **Advanced → Volumes → Add volume**:

| Setting | Value |
|---|---|
| Name | `mankulam-data` |
| Size | `1 GiB` |
| Access mode | **Single Read/Write** |
| Container mount path | `/data` |

This volume holds `/data/mankulam.db`. Without it, every redeploy would erase
bookings, leads and payments.

Do **not** mount the volume over `/app`.

### Environment variables

Add these at runtime. Values in `<...>` must be replaced.

```dotenv
APP_URL=https://book.mankulam.online
NEXT_PUBLIC_APP_URL=https://book.mankulam.online
DATABASE_URL=file:/data/mankulam.db
DB_FILE=/data/mankulam.db

ADMIN_EMAIL=owner@mankulam.online
ADMIN_PASSWORD=<new-long-unique-password>
SESSION_SECRET=<64-random-hex-characters>

NEXT_PUBLIC_BUSINESS_PHONE=+919497178403
NEXT_PUBLIC_WHATSAPP_NUMBER=919497178403
NEXT_PUBLIC_BUSINESS_EMAIL=hello@mankulam.online
NEXT_PUBLIC_BUSINESS_ADDRESS=Mankulam, Munnar, Idukki, Kerala 685565
NEXT_PUBLIC_ADVANCE_PERCENT=20

PAYU_KEY=<PayU test key>
PAYU_SALT=<PayU test salt>
PAYU_ENV=test
PAYU_FALLBACK_EMAIL=hello@mankulam.online
PAYMENT_GATEWAY=payu

WHATSAPP_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_VERIFY_TOKEN=mankulam-whatsapp-verify
OWNER_WHATSAPP=919497178403

IG_ACCESS_TOKEN=
IG_USER_ID=
IG_VERIFY_TOKEN=mankulam-instagram-verify
META_APP_SECRET=
IG_COMMENT_AUTOREPLY=true
META_GRAPH_VERSION=v23.0
```

Notes:

- `APP_URL` must be exactly `https://book.mankulam.online`, with no trailing
  slash. It controls the PayU `surl` / `furl` callback.
- Generate `SESSION_SECRET` with:

  ```powershell
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

- Until PayU credentials are available, leave `PAYU_KEY` and `PAYU_SALT` blank
  and set `PAYMENT_GATEWAY=`. The site and CRM still work; online payment is
  simply unavailable.
- Do not keep the starter admin password (`Mankulam@Munnar2026`). The settings
  page warns when it is still in use.
- WhatsApp and Instagram tokens can stay blank until Meta setup is complete.

Click **Create service**. Northflank starts the first build immediately.

---

## 5. First deploy checks

Open the service's **Builds** and **Logs** tabs.

A successful first run looks like:

```text
[entrypoint] Applying the database schema…
[entrypoint] First run — seeding experiences and guides.
[entrypoint] Database ready.
▲ Next.js 15.5.29
- Local: http://0.0.0.0:3000
```

Then open the temporary Northflank URL and check:

- `/api/health` → `{"ok":true,"service":"mankulam.online",...}`
- `/` → homepage loads
- `/experiences` → seeded packages
- `/book` → booking form
- `/admin/login` → sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`

If the health check fails during the first deploy, raise the initial delay to
`120` seconds and redeploy. Seeding a fresh SQLite database can take a little
longer than the default window.

---

## 6. Connect `book.mankulam.online`

In the service, open **Domains** (or **Networking → Domains**) and choose
**Add custom domain**. Enter:

```text
book.mankulam.online
```

Northflank shows a CNAME target, usually something like:

```text
p01--mankulam-web--<hash>.code.run
```

Copy it exactly, without `https://` and without a trailing dot.

### Cloudflare DNS

The domain is on Cloudflare (`leonard.ns.cloudflare.com`,
`mina.ns.cloudflare.com`).

1. Open <https://dash.cloudflare.com>.
2. Select `mankulam.online` → **DNS** → **Records**.
3. Click **Add record**:
   - Type: **CNAME**
   - Name: `book`
   - Target: the Northflank target
   - Proxy status: **DNS only** (grey cloud)
   - TTL: **Auto**
4. Save.

Keep it **DNS only** until Northflank shows the domain as active and the
certificate is issued. The Cloudflare proxy can block the HTTP validation
Northflank uses for Let's Encrypt.

Do not change the existing `@` or `www` records. The old static site at
`https://mankulam.online` must remain untouched.

After a few minutes:

- Northflank domain status becomes **Active**.
- `https://book.mankulam.online/api/health` returns `ok`.
- `https://book.mankulam.online` shows the new site with a valid padlock.

Optional: after the certificate is active, you may switch the Cloudflare record
to proxied (orange cloud) and set **SSL/TLS → Overview → Full (strict)**. Keep it
DNS-only if you want the simplest PayU callback path.

---

## 7. PayU: test, then live

The callback is generated automatically from `APP_URL`:

```text
https://book.mankulam.online/api/payments/payu/callback
```

You do **not** need a separate PayU webhook.

### Test

1. Set `PAYU_KEY` and `PAYU_SALT` to the PayU **test** credentials.
2. Set `PAYU_ENV=test` and `PAYMENT_GATEWAY=payu`.
3. Restart/redeploy the service.
4. Open `/admin/settings` and confirm PayU shows **Test mode** and **Active
   gateway**.
5. Make a booking, click **Pay now**, and complete the PayU test checkout.
6. Check `/admin/bookings` and `/admin/payments`:
   - success → booking `advance_paid` / payment `paid`
   - failure → booking stays unpaid, payment `failed`
   - pending → payment `pending`

### Live

1. Replace `PAYU_KEY` and `PAYU_SALT` with the live credentials.
2. Set `PAYU_ENV=live`.
3. Restart/redeploy.
4. In the PayU dashboard, make sure `https://book.mankulam.online` is registered
   as the website/domain if your account requires it.
5. Make one small real payment and refund it, or ask PayU support to verify the
   callback.

If PayU reports an invalid hash, the key/salt and `PAYU_ENV` do not match. Test
keys must be used with `PAYU_ENV=test`; live keys with `PAYU_ENV=live`.

---

## 8. Admin and CRM

- Login: `https://book.mankulam.online/admin/login`
- Email: `ADMIN_EMAIL`
- Password: `ADMIN_PASSWORD`

The admin credentials are environment-based. To rotate the password, change
`ADMIN_PASSWORD` in Northflank and restart the service. There is no separate
user database to update.

Check `/admin/settings` after every environment change. It shows:

- the active payment gateway
- PayU test/live mode
- whether the starter password is still in use
- the public URL the app believes it is running on

---

## 9. Backups

The SQLite file is `/data/mankulam.db` on the `mankulam-data` volume.

- If your Northflank plan shows **Volumes → Backups / Snapshots**, create a
  manual backup before every schema change and once a week.
- Otherwise, use the service **Shell** and copy the database at a quiet time:

  ```sh
  cp /data/mankulam.db /data/mankulam-$(date +%F).db
  ```

  Then download the copy through the platform's file browser if available.
- Keep at least one copy outside Northflank (your laptop, Google Drive, or
  Cloudflare R2). A volume protects against redeploys, not against account or
  region loss.
- Before switching PayU from test to live, take a backup.

---

## 10. Updates

Push to `main`:

```powershell
git add .
git commit -m "Describe the change"
git push
```

If auto-deploy is enabled, Northflank builds and deploys the new commit. If not,
click **Build latest commit** in the service.

Schema changes: `docker-entrypoint.sh` runs `prisma db push` on every start.
Back up the volume first; `db push` can alter or drop columns when the schema
changes.

Changing a `NEXT_PUBLIC_*` value requires a **rebuild**, not just a restart,
because it is baked into the browser bundle. `APP_URL`, PayU keys and other
server-only values only need a restart.

---

## 11. Troubleshooting

| Symptom | Fix |
|---|---|
| Build fails at `npm ci` | Commit an up-to-date `package-lock.json`; do not edit it by hand. |
| `Unable to open database file` | Volume is missing or not mounted at `/data`; check `DATABASE_URL=file:/data/mankulam.db`. |
| Health check fails on first deploy | Raise initial delay to `120s`; check runtime logs for seed errors. |
| Site loads but links point to `localhost:3000` | `NEXT_PUBLIC_APP_URL` was missing at build time; add the build argument and rebuild. |
| 502 / connection refused | The app is not listening on port `3000`; check the service port and logs. |
| Out of memory during requests | Move from `nf-compute-20` to `nf-compute-50` or higher. |
| Domain stays pending | Cloudflare proxy is on; set the record to **DNS only**, confirm the CNAME target, and wait for propagation. |
| PayU invalid hash | Key/salt and `PAYU_ENV` mismatch; test keys with `test`, live keys with `live`. |
| PayU success does not update the booking | `APP_URL` is wrong or has a trailing slash; the callback must be `https://book.mankulam.online/api/payments/payu/callback`. |
| Card declined at signup | Enable international online payments with the bank, or use another Visa/Mastercard. |

---

## 12. Go-live checklist

- [ ] GitHub repo is private and contains no `.env` or database file.
- [ ] Northflank service is running on `nf-compute-50`.
- [ ] Volume `mankulam-data` is mounted at `/data`.
- [ ] `https://book.mankulam.online/api/health` returns `ok`.
- [ ] Admin password is no longer the starter password.
- [ ] `SESSION_SECRET` is a fresh 64-character random string.
- [ ] PayU test payment succeeds and appears in CRM.
- [ ] PayU failure leaves the booking unpaid.
- [ ] PayU live keys and `PAYU_ENV=live` are set.
- [ ] One small live payment is verified and refunded.
- [ ] A backup of `/data/mankulam.db` exists outside Northflank.
- [ ] The old `https://mankulam.online` still serves the original static site.

---

## 13. WhatsApp & Instagram bots (24/7)

The web/QR bots cannot run on Cloudflare Workers — they need a persistent Node
process. If they run on a laptop they stop whenever it sleeps or powers off.
Create two more Northflank services in the same project:

### 13.1 WhatsApp Web bot

1. **New Service → From repository** → same GitHub repo and branch.
2. Build:
   - Dockerfile path: `bot/Dockerfile`
   - Build context: `bot/`
   - No ports to expose.
3. Environment:
   - `BOT_API_URL` = `https://book.mankulam.online`
   - `BOT_API_KEY` = the same value set as the Worker secret (from your local `.env`)
   - `AUTH_DIR` = `/auth`
4. Add a persistent volume mounted at `/auth` so the linked WhatsApp session
   survives restarts. Without it you must scan the QR after every deploy.
5. Use at least `nf-compute-20`; `nf-compute-50` is safer.

After it starts, open **CRM → Channels** at
`https://admin.mankulam.online/channels`. The QR appears there automatically.
Scan it with WhatsApp → Settings → Linked devices → Link a device.

### 13.2 Instagram Web bot

1. **New Service → From repository** → same repo/branch.
2. Build:
   - Dockerfile path: `bot-instagram/Dockerfile`
   - Build context: `bot-instagram/`
   - No ports to expose.
3. Environment:
   - `BOT_API_URL` = `https://book.mankulam.online`
   - `BOT_API_KEY` = same key as above
4. It needs more memory because it runs Chromium — use `nf-compute-50` or larger.
5. Before it can work, paste exported Instagram cookies in
   **CRM → Channels → Instagram Web** and click **Save cookies**.

The bots talk to the live Worker over the Bearer-key API, so they do not need
access to the app's SQLite file or D1. All conversations still live in the
shared CRM. Both bots are unofficial automation and can be restricted by Meta;
use dedicated numbers/accounts and re-export Instagram cookies when they expire.
