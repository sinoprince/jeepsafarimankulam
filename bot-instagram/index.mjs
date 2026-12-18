import { chromium } from "playwright";

const API = process.env.BOT_API_URL || "http://app:3000";
const KEY = process.env.BOT_API_KEY || "";
const POLL_MS = Number(process.env.IG_POLL_MS || 20000);
const MIN_GAP_MS = Number(process.env.BOT_MIN_GAP_MS || 1500);

const seen = new Set();
let lastSentAt = 0;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(pathname, options = {}) {
  const res = await fetch(`${API}${pathname}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${KEY}`,
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`${pathname} -> ${res.status}`);
  return res.json();
}

async function setStatus(igStatus) {
  try {
    await api("/api/bot/status", {
      method: "POST",
      body: JSON.stringify({ igStatus }),
    });
  } catch {
    // App may be redeploying.
  }
}

async function openThread(page, threadId) {
  await page.goto(`https://www.instagram.com/direct/t/${threadId}/`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForTimeout(1500);
}

async function reply(page, text) {
  const box = page.locator('div[role="textbox"]').last();
  await box.waitFor({ timeout: 10000 });
  await box.fill(text);
  await box.press("Enter");
  const wait = Math.max(0, MIN_GAP_MS - (Date.now() - lastSentAt));
  if (wait) await sleep(wait);
  lastSentAt = Date.now();
}

async function run() {
  if (!KEY) {
    console.error("BOT_API_KEY is required");
    process.exit(1);
  }

  const config = await api("/api/bot/status");
  if (!config.igCookies) {
    console.log("No Instagram cookies saved in CRM → Channels yet.");
    await setStatus("not_configured");
    return;
  }

  let cookies;
  try {
    cookies = JSON.parse(config.igCookies);
  } catch {
    console.error("Stored Instagram cookies are not valid JSON.");
    await setStatus("error");
    return;
  }

  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const context = await browser.newContext({
    cookies: cookies.map((c) => ({
      ...c,
      url: c.url || "https://www.instagram.com/",
    })),
  });
  const page = await context.newPage();

  await page.goto("https://www.instagram.com/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);
  if (page.url().includes("/accounts/login") || page.url().includes("/login")) {
    console.error("Instagram cookies expired — export fresh cookies in CRM → Channels.");
    await setStatus("login_required");
    await browser.close();
    return;
  }
  await setStatus("connected");
  console.log("Instagram session active.");

  while (true) {
    try {
      // Owner replies queued by the CRM.
      const outbound = await api("/api/bot/outbound");
      const acked = [];
      for (const item of outbound.messages || []) {
        if (item.channel !== "instagram") continue;
        try {
          await openThread(page, item.to);
          await reply(page, item.body);
          acked.push(item.id);
        } catch (error) {
          console.error("Owner reply failed:", error.message);
          break;
        }
      }
      if (acked.length) {
        await api("/api/bot/outbound", {
          method: "POST",
          body: JSON.stringify({ ids: acked }),
        });
      }

      // New inbound DMs.
      await page.goto("https://www.instagram.com/direct/inbox/", {
        waitUntil: "domcontentloaded",
      });
      await page.waitForTimeout(2500);
      const hrefs = await page
        .locator('a[href^="/direct/t/"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
      const unique = [...new Set(hrefs)].slice(0, 5);

      for (const href of unique) {
        const threadId = href.split("/").filter(Boolean).pop();
        if (!threadId) continue;
        await openThread(page, threadId);
        const texts = (await page.locator('div[dir="auto"]').allTextContents())
          .map((t) => t.trim())
          .filter(Boolean);
        const latest = texts[texts.length - 1];
        if (!latest) continue;
        const key = `${threadId}:${latest.slice(0, 80)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        try {
          const result = await api("/api/bot/inbound", {
            method: "POST",
            body: JSON.stringify({
              channel: "instagram",
              senderId: threadId,
              text: latest.slice(0, 2000),
              externalId: key.slice(0, 120),
            }),
          });
          for (const message of result.messages || []) await reply(page, message);
        } catch (error) {
          console.error("Inbound failed:", error.message);
        }
      }
    } catch (error) {
      console.error("Poll failed:", error.message);
    }
    await sleep(POLL_MS);
  }
}

run().catch(async (error) => {
  console.error("Instagram bot failed:", error.message);
  await setStatus("error").catch(() => {});
  process.exit(1);
});
