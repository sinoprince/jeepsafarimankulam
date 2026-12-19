import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from "@whiskeysockets/baileys";
import qrcode from "qrcode-terminal";
import QRCode from "qrcode";
import fs from "node:fs";
import http from "node:http";
import { api, hasApiKey, postStatus } from "./shared.mjs";

const AUTH_DIR = process.env.AUTH_DIR || "./auth";
const PER_JID_PER_MIN = Number(process.env.BOT_PER_JID_PER_MIN || 12);
const GLOBAL_PER_MIN = Number(process.env.BOT_GLOBAL_PER_MIN || 60);
const MIN_GAP_MS = Number(process.env.BOT_MIN_GAP_MS || 1500);

const seen = new Set();
const perJid = new Map();
const globalTimes = [];

function prune(times, now) {
  while (times.length && now - times[0] > 60000) times.shift();
}

function allowed(jid) {
  const now = Date.now();
  prune(globalTimes, now);
  const jidTimes = perJid.get(jid) || [];
  prune(jidTimes, now);
  if (jidTimes.length >= PER_JID_PER_MIN || globalTimes.length >= GLOBAL_PER_MIN) return false;
  if (jidTimes.length && now - jidTimes[jidTimes.length - 1] < MIN_GAP_MS) return false;
  jidTimes.push(now);
  perJid.set(jid, jidTimes);
  globalTimes.push(now);
  return true;
}

async function sendText(sock, jid, text) {
  await sock.sendMessage(jid, { text });
  await new Promise((r) => setTimeout(r, MIN_GAP_MS));
}

async function start() {
  if (!hasApiKey()) {
    console.error("BOT_API_KEY is required");
    process.exit(1);
  }
  fs.mkdirSync(AUTH_DIR, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    browser: ["Chrome", "Windows", "10"],
    connectTimeoutMs: 60000,
    qrTimeout: 60000,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      console.log("Scan this QR with WhatsApp → Linked devices:");
      qrcode.generate(qr, { small: true });
      try {
        const dataUrl = await QRCode.toDataURL(qr, { width: 512, margin: 2 });
        await postStatus({ status: "connecting", qr: dataUrl });
      } catch (error) {
        console.error("Could not publish QR:", error.message);
      }
    }
    if (connection === "close") {
      const loggedOut =
        lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut;
      if (loggedOut) {
        fs.rmSync(AUTH_DIR, { recursive: true, force: true });
        console.log("Logged out — session cleared. Restarting for a new QR.");
      }
      await postStatus({
        status: loggedOut ? "logged_out" : "disconnected",
        qr: null,
      });
      setTimeout(start, loggedOut ? 1000 : 5000);
    }
    if (connection === "open") {
      console.log("WhatsApp connected.");
      await postStatus({
        status: "connected",
        qr: null,
        phone: sock.user?.id || null,
      });
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      if (msg.key.fromMe || !msg.message) continue;
      const id = msg.key.id;
      if (!id || seen.has(id)) continue;
      seen.add(id);
      if (seen.size > 2000) seen.clear();

      const text =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        msg.message.buttonsResponseMessage?.selectedButtonId ||
        msg.message.listResponseMessage?.singleSelectReply?.selectedRowId;
      if (!text?.trim()) continue;

      const jid = msg.key.remoteJid;
      if (!jid || jid === "status@broadcast") continue;

      if (!allowed(jid)) {
        console.log("Rate limit reached — skipping auto-reply for", jid);
        continue;
      }

      try {
        const result = await api("/api/bot/inbound", {
          method: "POST",
          body: JSON.stringify({
            senderId: jid.replace(/@s.whatsapp.net/, ""),
            senderName: msg.pushName || undefined,
            text: text.slice(0, 2000),
            externalId: id,
          }),
        });
        for (const reply of result.messages || []) {
          await sendText(sock, jid, reply);
        }
      } catch (error) {
        console.error("Inbound failed:", error.message);
      }
    }
  });

  // Owner replies from the CRM are queued in the app for this service.
  setInterval(async () => {
    try {
      const result = await api("/api/bot/outbound");
      const sentIds = [];
      for (const item of result.messages || []) {
        try {
          await sendText(sock, `${item.to}@s.whatsapp.net`, item.body);
          sentIds.push(item.id);
        } catch (error) {
          console.error("Owner reply failed:", error.message);
          break;
        }
      }
      if (sentIds.length) {
        await api("/api/bot/outbound", {
          method: "POST",
          body: JSON.stringify({ ids: sentIds }),
        });
      }
    } catch (error) {
      // App may be redeploying; try again next tick.
    }
  }, 5000);
}

// Instagram needs Chromium (~2 GB). On small/free hosts set
// ENABLE_INSTAGRAM=false to run the WhatsApp bot alone.
if (process.env.ENABLE_INSTAGRAM !== "false") {
  import("./instagram.mjs")
    .then(({ startInstagramBot }) => startInstagramBot())
    .catch((error) => console.error("[instagram] stopped:", error.message));
} else {
  console.log("[instagram] disabled by ENABLE_INSTAGRAM=false");
}

start().catch((error) => {
  console.error("[whatsapp] failed:", error);
  process.exit(1);
});

// Render's free Web Service plan expects an HTTP port. The bot itself does not
// need one, so expose a minimal health endpoint when PORT is set.
const port = Number(process.env.PORT || 0);
if (port) {
  http
    .createServer((_req, res) => {
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("ok");
    })
    .listen(port, "0.0.0.0", () => console.log(`[health] listening on ${port}`));
}
