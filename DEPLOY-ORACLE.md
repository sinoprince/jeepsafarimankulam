# Always-on bots on Oracle Cloud Free Tier (no monthly cost)

Oracle's **Always Free** tier includes an Ampere ARM VM large enough to run both
bots. You need a card for signup verification, but the resources listed below
are never charged. The bots only need **outbound** internet, so no inbound ports
or firewall changes are required.

---

## 1. Create the free VM

1. Sign up at <https://cloud.oracle.com> → Free Tier.
2. Create a VM instance:
   - Image: **Ubuntu 24.04 (arm64)** — pick `aarch64`/ARM shape
   - Shape: **VM.Standard.A1.Flex**
   - OCPUs: **2** (or 4 if available), RAM: **12 GB** (or 24 GB)
   - Boot volume: **50 GB** (within the free allowance)
   - Add your SSH public key
3. If you get `Out of capacity`, try a different region or reduce to 1 OCPU /
   6 GB and try again. ARM capacity is released throughout the day.
4. Note the public IP and SSH in:

```powershell
ssh ubuntu@<your-vm-ip>
```

---

## 2. Install Docker

On the VM:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin git
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
newgrp docker
```

---

## 3. Get the code and configure

```bash
git clone https://github.com/sinoprince/jeepsafarimankulam.git
cd mankulam.online
```

Create a minimal `.env` for the bot:

```bash
cat > .env <<'EOF'
BOT_API_URL=https://book.mankulam.online
BOT_API_KEY=PASTE_THE_KEY_HERE
AUTH_DIR=/auth
IG_POLL_MS=20000
EOF
```

Use the same `BOT_API_KEY` that is set on the Cloudflare Worker. It is the key
I generated for you — it must match exactly.

---

## 4. Start both bots

```bash
docker compose up -d --build bot
docker logs -f mankulam-bot
```

The first build installs Playwright and Chromium and can take several minutes.

Docker is configured with `restart: unless-stopped`, and Docker itself starts
on boot, so the bots come back automatically after a reboot. The WhatsApp
session is stored in the `bot-auth` Docker volume, so you only scan the QR once.

---

## 5. Connect the channels

1. Open **CRM → Channels** at `https://admin.mankulam.online/channels`.
2. WhatsApp: scan the QR that appears there with
   WhatsApp → Settings → Linked devices → Link a device.
3. Instagram: paste exported cookies into **Instagram Web** and save. The bot
   reports `connected`, and retries every minute if cookies are missing/expired.

---

## 6. Updates

```bash
cd ~/mankulam.online
git pull
docker compose up -d --build bot
```

Only the `bot/` folder is rebuilt; the website/CRM on Cloudflare is unaffected.

---

## Notes

- No inbound ports are needed — the bots connect out to `book.mankulam.online`.
- Chromium on ARM64 is supported by Playwright; the Dockerfile runs
  `npx playwright install chromium --with-deps` during build.
- These are unofficial automation methods; Meta can restrict accounts. Use a
  dedicated WhatsApp number/Instagram account.
