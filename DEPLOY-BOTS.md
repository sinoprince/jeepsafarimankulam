# Always-on bots (WhatsApp + Instagram in one service)

The website and CRM run on Cloudflare Workers and stay online by themselves.
The WhatsApp Web and Instagram Web bots need a persistent Node process, so they
run together in **one** always-on container from `bot/`.

Both bots call the live app over:

- `BOT_API_URL` = `https://book.mankulam.online`
- `BOT_API_KEY` = the same value as the Worker secret / your local `.env`

All conversations are stored in the shared CRM (D1); the bots do not need the
app's database file.

---

## Option A — Render (Blueprint)

1. Render dashboard → **New → Blueprint**.
2. Connect GitHub repo `sinoprince/jeepsafarimankulam`, branch `main`.
3. Render finds `render.yaml` at the repo root → click **Apply**.
4. When prompted for `BOT_API_KEY`, paste the same key used by the Worker.
5. One background worker `mankulam-bots` is created:
   - Dockerfile: `bot/Dockerfile` (installs Playwright/Chromium)
   - Plan `1c-2g` (Chromium needs 2 GB RAM)
   - Region Singapore
   - 1 GB disk mounted at `/auth` so the WhatsApp link survives restarts
6. No ports need to be exposed. Logs show both bots' status.

> Render's free 512 MB plan is too small for Chromium — use `1c-2g`.

---

## Option B — Railway

Create **one service** from `sinoprince/jeepsafarimankulam`:

- **New Service → GitHub Repo →** same repo, branch `main`
- Settings → Build → **Root Directory:** `bot`
- Dockerfile: `bot/Dockerfile` (`bot/railway.json` is detected)
- Variables:
  - `BOT_API_URL` = `https://book.mankulam.online`
  - `BOT_API_KEY` = same key as the Worker secret
  - `AUTH_DIR` = `/auth`
  - `IG_POLL_MS` = `20000`
- **Volumes → New Volume → Mount Path:** `/auth`
- Give the service at least 2 GB RAM for Chromium.

---

## After deployment

1. Open **CRM → Channels** at `https://admin.mankulam.online/channels`.
2. WhatsApp: the QR appears automatically once the bot connects. Scan with
   WhatsApp → Settings → Linked devices → Link a device. Status becomes
   **CONNECTED**.
3. Instagram: paste exported cookies into **Instagram Web**, click **Save
   cookies**, then the bot reports `connected`. If cookies are missing or
   expired, it retries every minute.

Both bots enforce rate limits (12 messages per number/minute, 60 global,
1.5 s between replies) and hand off to a human when a guest asks for one.

These are unofficial automation methods; Meta can restrict accounts. Prefer
dedicated numbers/accounts.
