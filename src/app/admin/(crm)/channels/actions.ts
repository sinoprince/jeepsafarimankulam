"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function set(key: string, value: string) {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function saveInstagramCookies(formData: FormData) {
  await requireAdmin();
  const raw = String(formData.get("cookies") || "").trim();
  let value = "";
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error("not an array");
      value = JSON.stringify(parsed);
    } catch {
      value = "";
    }
  }
  await set("ig_cookies", value);
  await set("ig_status", value ? "configured" : "not_configured");
  revalidatePath("/admin/channels");
  redirect("/admin/channels?saved=1");
}
