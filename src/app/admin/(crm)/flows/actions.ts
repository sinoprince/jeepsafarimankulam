"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { saveBotFlow } from "@/lib/flows";

const flowSchema = z.object({
  greeting: z.string().trim().min(10).max(2000),
  bookingIntro: z.string().trim().min(3).max(600),
  datePrompt: z.string().trim().min(3).max(400),
  paxPrompt: z.string().trim().min(3).max(400),
  namePrompt: z.string().trim().min(3).max(400),
  phonePrompt: z.string().trim().min(3).max(400),
  humanReply: z.string().trim().min(3).max(600),
  fallback: z.string().trim().min(3).max(1000),
});

export async function saveFlow(formData: FormData) {
  await requireAdmin();
  const parsed = flowSchema.safeParse({
    greeting: formData.get("greeting"),
    bookingIntro: formData.get("bookingIntro"),
    datePrompt: formData.get("datePrompt"),
    paxPrompt: formData.get("paxPrompt"),
    namePrompt: formData.get("namePrompt"),
    phonePrompt: formData.get("phonePrompt"),
    humanReply: formData.get("humanReply"),
    fallback: formData.get("fallback"),
  });
  if (!parsed.success) return;
  await saveBotFlow(parsed.data);
  revalidatePath("/admin/flows");
  redirect("/admin/flows?saved=1");
}
