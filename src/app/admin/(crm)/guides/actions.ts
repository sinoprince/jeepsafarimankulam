"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const guideSchema = z.object({
  name: z.string().trim().min(2, "Enter the guide's name").max(80),
  languages: z.string().trim().min(2, "Add at least one language").max(140),
  experience: z.coerce.number().int().min(0).max(60),
  ratePerDay: z.coerce.number().int().min(0).max(100000),
  bio: z.string().trim().max(2000).optional().or(z.literal("")),
  photo: z.string().trim().max(300).optional().or(z.literal("")),
  active: z.boolean(),
});

function refreshGuides() {
  revalidatePath("/");
  revalidatePath("/guides");
  revalidatePath("/book");
  revalidatePath("/jeep-safari");
  revalidatePath("/admin");
  revalidatePath("/admin/guides");
}

export async function saveGuide(
  _prev: { error?: string; ok?: boolean },
  formData: FormData
): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin();

  const parsed = guideSchema.safeParse({
    name: formData.get("name"),
    languages: formData.get("languages"),
    experience: formData.get("experience"),
    ratePerDay: formData.get("ratePerDay"),
    bio: formData.get("bio"),
    photo: formData.get("photo"),
    active: formData.get("active") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check the guide details." };
  }

  const input = parsed.data;
  const id = String(formData.get("id") || "");
  const data = {
    name: input.name,
    languages: input.languages,
    experience: input.experience,
    ratePerDay: input.ratePerDay,
    bio: input.bio || "",
    photo: input.photo || "",
    active: input.active,
  };

  if (id) {
    const existing = await prisma.guide.findUnique({ where: { id } });
    if (!existing) return { error: "Guide not found." };
    await prisma.guide.update({ where: { id }, data });
  } else {
    await prisma.guide.create({ data });
  }

  refreshGuides();
  redirect("/admin/guides?saved=1");
}

export async function deleteGuide(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;

  const guide = await prisma.guide.findUnique({
    where: { id },
    include: { _count: { select: { bookings: true } } },
  });
  if (!guide) return;

  if (guide._count.bookings > 0) {
    await prisma.guide.update({ where: { id }, data: { active: false } });
    refreshGuides();
    redirect("/admin/guides?archived=1");
  }

  await prisma.guide.delete({ where: { id } });
  refreshGuides();
  redirect("/admin/guides?deleted=1");
}
