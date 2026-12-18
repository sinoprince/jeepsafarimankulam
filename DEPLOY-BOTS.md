# Always-on WhatsApp & Instagram bots

The website and CRM run on Cloudflare Workers and stay online by themselves.
The WhatsApp Web and Instagram Web bots need a persistent Node process, so they
must run on a host that is always on. Both call the live app over:

- `BOT_API_URL` = `https://book.mankulam.online`
- `BOT_API_KEY` = the same value as the Worker secret / your local `.env`

All conversations are stored in the shared CRM (D1); the bots do not need the
app's database file.

---

## Option A — Render (Blueprint)

1. Render dashboard → **New → Blueprint**.
2. Connect GitHub repo `sinoprince/jeepsafarimankulam`, branch `main`.
3. Render detects `render.yaml` at the repo root. Click **Apply**.
4. When prompted for `BOT_API_KEY`, paste the same key used by the Worker.
5. Two background workers are created:
   - `mankulam-whatsapp-bot` — with a 1 GB disk mounted at `/auth` so the
     WhatsApp link survives restarts.
   - `mankulam-instagram-bot` — 2 GB RAM for Chromium.
6. No ports need to be exposed. Deploy logs show the QR and connection status.

> Render free plan has only 512 MB RAM. The Instagram worker uses `1c-2g`
> because Chromium needs more memory; the WhatsApp worker can stay on
> `0.5c-512mb`.

---

## Option B — Railway

Create **two services** in one project, both from the same GitHub repo:

### WhatsApp service
- **New Service → GitHub Repo →** `sinoprince/jeepsafarimankulam`
- Settings → Build → **Root Directory:** `bot`
- Dockerfile: `bot/Dockerfile` (the `bot/railway.json` config is detected)
- Variables:
  - `BOT_API_URL` = `https://book.mankulam.online`
  - `BOT_API_KEY` = same key as the Worker secret
  - `AUTH_DIR` = `/auth`
- **Volumes → New Volume → Mount Path:** `/auth`

### Instagram service
- **New Service → GitHub Repo →** same repo
- Settings → Build → **Root Directory:** `bot-instagram`
- Dockerfile: `bot-instagram/Dockerfile`
- Variables:
  - `BOT_API_URL` = `https://book.mankulam.online`
  - `BOT_API_KEY` = same key
  - `IG_POLL_MS` = `20000`
- Give this service at least 2 GB RAM for Chromium.

---

## After deployment

1. Open **CRM → Channels** at `https://admin.mankulam.online/channels`.
2. WhatsApp: the QR appears automatically once the bot connects. Scan with
   WhatsApp → Settings → Linked devices → Link a device. Status becomes
   **CONNECTED**.
3. Instagram: paste exported cookies into **Instagram Web**, click **Save
   cookies**, then the bot reports `connected`. Re-export cookies when they
   expire.

Both bots enforce rate limits (12 messages per number/minute, 60 global,
1.5 s between replies) and hand off to a human when a guest asks for one.

These are unofficial automation methods; Meta can restrict accounts. Prefer
dedicated numbers/accounts.
