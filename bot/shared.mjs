const API = process.env.BOT_API_URL || "http://app:3000";
const KEY = process.env.BOT_API_KEY || "";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function hasApiKey() {
  return Boolean(KEY);
}

export async function api(pathname, options = {}) {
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

export async function postStatus(body) {
  try {
    await api("/api/bot/status", {
      method: "POST",
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error("Status update failed:", error.message);
  }
}
