# WhatsApp bot on a card-free free host (Instagram disabled)

This is the no-credit-card option. It runs **only the WhatsApp bot** on a free
Render Web Service. Instagram needs Chromium (~2 GB), which free tiers don't
provide, so it is disabled with `ENABLE_INSTAGRAM=false`.

> Limits of free hosting: no persistent disk (the WhatsApp link is lost when
> the service restarts, so you re-scan the QR), and free services sleep after
> inactivity. Use a free uptime pinger to keep it awake.

## Render free Web Service

1. Render dashboard → **New → Web Service**.
2. Connect GitHub repo `sinoprince/jeepsafarimankulam`, branch `main`.
3. Settings:
   - **Name:** `mankulam-wa-bot`
   - **Language / Runtime:** **Docker**
   - **Plan:** **Free**
   - **Region:** Singapore (or nearest)
   - **Build → Root Directory:** `bot`
   - **Dockerfile Path:** `./Dockerfile`
   - **Docker Context:** blank / `.`
   - **Health Check Path:** `/`
4. Environment variables:
   - `BOT_API_URL` = `https://book.mankulam.online`
   - `BOT_API_KEY` = same key as the Worker secret
   - `AUTH_DIR` = `/auth`
   - `ENABLE_INSTAGRAM` = `false`
   - `PORT` = `10000` (Render normally sets this automatically)
5. Click **Deploy**.

The Dockerfile still installs Chromium during build; that's fine, it just isn't
started. (A lighter WhatsApp-only image can be added later if needed.)

## Keep it awake

Free Render services sleep after ~15 minutes of no requests. Create a free
account at <https://cron-job.org> and ping:

```
https://mankulam-wa-bot.onrender.com/
```

every **10 minutes**. The bot returns `ok`.

## Connect WhatsApp

Open **CRM → Channels** at `https://admin.mankulam.online/channels`. The QR
appears when the bot starts; scan it with
WhatsApp → Settings → Linked devices → Link a device.

If the service restarts and the QR returns, scan again — free plans have no
persistent disk.

## Upgrading later

With a paid plan (Render worker `1c-2g`, Hetzner VPS, or Oracle free ARM with a
card), remove `ENABLE_INSTAGRAM=false` and use `DEPLOY-BOTS.md` /
`DEPLOY-ORACLE.md` to run both bots with a persistent `/auth` volume.
