# WhatsApp + Instagram bots on Cloudflare Containers

Cloudflare Containers can run the same bot image as a long-lived Linux
container. This keeps the bots on Cloudflare alongside the site/CRM.

> Requires the **Workers Paid plan** and a card. Containers are not available
> on the free plan. If you have no card, use `DEPLOY-FREE.md` or
> `DEPLOY-ORACLE.md` instead.

A separate Worker project is provided in `cloudflare-bot/` so it does not
interfere with the OpenNext app Worker at the repo root.

## Deploy

1. Make sure Docker is running locally — Wrangler builds and uploads the image
   during deploy.
2. From the repo root:

   ```powershell
   cd cloudflare-bot
   npx.cmd wrangler secret put BOT_API_URL
   npx.cmd wrangler secret put BOT_API_KEY
   npx.cmd wrangler deploy
   ```

   Values:
   - `BOT_API_URL` = `https://book.mankulam.online`
   - `BOT_API_KEY` = the same key set on the main Worker (from `.env`)

3. To run only WhatsApp on a smaller container, edit `wrangler.jsonc` and set
   `ENABLE_INSTAGRAM` to `"false"` under `vars`, then deploy again.

## What it creates

- Worker: `mankulam-bots`
- Container image built from `bot/Dockerfile` (same image used by Docker Compose)
- One `BotContainer` Durable Object named `singleton`
- Instance type `standard-1` (1/2 vCPU, 4 GB RAM, 8 GB disk) — enough for Chromium
- `enableInternet: true` so Baileys/Playwright can reach WhatsApp/Instagram
- A one-minute alarm keeps the singleton DO and container warm

## Verify

```powershell
npx.cmd wrangler containers list
npx.cmd wrangler containers images list
```

Visit `https://mankulam-bots.<your-subdomain>.workers.dev/` — it should
return `ok` from the bot's health endpoint.

Then open **CRM → Channels** at `admin.mankulam.online/channels`:
- WhatsApp QR appears; scan with WhatsApp → Linked devices.
- Instagram connects after you save cookies.

## Notes

- The first deploy can take several minutes while Cloudflare provisions the image.
- The container's filesystem is not a guaranteed permanent store for the
  WhatsApp session. If the QR returns after a restart, scan it again. Cloudflare
  container snapshots can be used later for durable auth state.
- Browser traffic may be restricted by Meta; use dedicated accounts.
- This is separate from your main Worker — billing for Containers is based on
  instance runtime, so check Cloudflare's Containers pricing before enabling it.
