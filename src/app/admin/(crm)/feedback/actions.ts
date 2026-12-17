"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

type FeedbackStatus = "pending" | "approved" | "hidden";

function refreshPublicPages() {
  revalidatePath("/admin/feedback");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/feedback");
}

export async function setFeedbackStatus(id: string, status: FeedbackStatus) {
  await requireAdmin();
  if (!["pending", "approved", "hidden"].includes(status)) return;
  await prisma.feedback.update({ where: { id }, data: { status } });
  refreshPublicPages();
}

export async function deleteFeedback(id: string) {
  await requireAdmin();
  await prisma.feedback.delete({ where: { id } });
  refreshPublicPages();
}
