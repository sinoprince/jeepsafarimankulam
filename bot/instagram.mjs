import { chromium } from "playwright";
import { api, postStatus, sleep } from "./shared.mjs";

const POLL_MS = Number(process.env.IG_POLL_MS || 20000);
const MIN_GAP_MS = Number(process.env.BOT_MIN_GAP_MS || 1500);

const seen = new Set();
let lastSentAt = 0;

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

async function session() {
  const config = await api("/api/bot/status");
  if (!config.igCookies) {
    await postStatus({ igStatus: "not_configured" });
    return null;
  }
  let cookies;
  try {
    cookies = JSON.parse(config.igCookies);
  } catch {
    await postStatus({ igStatus: "error" });
    return null;
  }

  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const context = await browser.newContext({
    cookies: cookies.map((c) => ({ ...c, url: c.url || "https://www.instagram.com/" })),
  });
  const page = await context.newPage();
  await page.goto("https://www.instagram.com/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);
  if (page.url().includes("/accounts/login") || page.url().includes("/login")) {
    await postStatus({ igStatus: "login_required" });
    await browser.close();
    return null;
  }
  await postStatus({ igStatus: "connected" });
  console.log("[instagram] session active.");
  return { browser, page };
}

async function poll(page) {
  const outbound = await api("/api/bot/outbound");
  const acked = [];
  for (const item of outbound.messages || []) {
    if (item.channel !== "instagram") continue;
    try {
      await openThread(page, item.to);
      await reply(page, item.body);
      acked.push(item.id);
    } catch (error) {
      console.error("[instagram] owner reply failed:", error.message);
      break;
    }
  }
  if (acked.length) {
    await api("/api/bot/outbound", {
      method: "POST",
      body: JSON.stringify({ ids: acked }),
    });
  }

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
      console.error("[instagram] inbound failed:", error.message);
    }
  }
}

/** Runs forever alongside the WhatsApp bot; retries if cookies are missing/expired. */
export async function startInstagramBot() {
  while (true) {
    try {
      const s = await session();
      if (s) {
        while (true) {
          try {
            await poll(s.page);
          } catch (error) {
            console.error("[instagram] poll failed:", error.message);
            break;
          }
          await sleep(POLL_MS);
        }
        await s.browser.close();
      }
    } catch (error) {
      console.error("[instagram] session failed:", error.message);
      await postStatus({ igStatus: "error" });
    }
    await sleep(60000);
  }
}
