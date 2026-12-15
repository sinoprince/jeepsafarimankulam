"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { packageFormSchema } from "@/lib/validation";

function lines(value: FormDataEntryValue | null): string[] {
  return String(value || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 30);
}

function refreshPublic(slug?: string) {
  revalidatePath("/");
  revalidatePath("/experiences");
  revalidatePath("/jeep-safari");
  revalidatePath("/guides");
  revalidatePath("/book");
  if (slug) revalidatePath(`/experiences/${slug}`);
}

function refreshAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/experiences");
}

export async function saveExperience(
  _prev: { error?: string; ok?: boolean },
  formData: FormData
): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin();

  const parsed = packageFormSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    category: formData.get("category"),
    summary: formData.get("summary"),
    description: formData.get("description"),
    location: formData.get("location"),
    duration: formData.get("duration"),
    pricePerPerson: formData.get("pricePerPerson") || 0,
    pricePerJeep: formData.get("pricePerJeep") || 0,
    maxGuests: formData.get("maxGuests"),
    highlights: String(formData.get("highlights") || ""),
    includes: String(formData.get("includes") || ""),
    excludes: String(formData.get("excludes") || ""),
    image: formData.get("image") || "/images/hero.jpg",
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
    sortOrder: formData.get("sortOrder") || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check the experience details." };
  }

  const input = parsed.data;
  if (!input.pricePerPerson && !input.pricePerJeep) {
    return { error: "Add at least one price — per person or per jeep." };
  }

  const image = input.image.trim();
  if (!/^(\/|https?:\/\/)/.test(image)) {
    return { error: "Image should be a local path (e.g. /images/hero.jpg) or an https URL." };
  }

  const id = String(formData.get("id") || "");
  const data = {
    title: input.title,
    slug: input.slug,
    category: input.category,
    summary: input.summary,
    description: input.description,
    location: input.location,
    duration: input.duration,
    pricePerPerson: input.pricePerPerson || null,
    pricePerJeep: input.pricePerJeep || null,
    maxGuests: input.maxGuests,
    highlights: JSON.stringify(lines(formData.get("highlights"))),
    includes: JSON.stringify(lines(formData.get("includes"))),
    excludes: JSON.stringify(lines(formData.get("excludes"))),
    image,
    featured: Boolean(input.featured),
    active: input.active !== false,
    sortOrder: input.sortOrder ?? 0,
  };

  const clash = await prisma.package.findFirst({
    where: { slug: input.slug, ...(id ? { NOT: { id } } : {}) },
    select: { id: true },
  });
  if (clash) {
    return { error: "That URL slug is already used by another experience." };
  }

  if (id) {
    const existing = await prisma.package.findUnique({ where: { id } });
    if (!existing) return { error: "Experience not found." };
    await prisma.package.update({ where: { id }, data });
    refreshPublic(input.slug);
    if (existing.slug !== input.slug) refreshPublic(existing.slug);
  } else {
    await prisma.package.create({ data });
    refreshPublic(input.slug);
  }

  refreshAdmin();
  redirect("/admin/experiences?saved=1");
}

export async function deleteExperience(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;

  const pkg = await prisma.package.findUnique({
    where: { id },
    include: { _count: { select: { bookings: true } } },
  });
  if (!pkg) return;

  if (pkg._count.bookings > 0) {
    await prisma.package.update({ where: { id }, data: { active: false } });
    refreshPublic(pkg.slug);
    refreshAdmin();
    redirect("/admin/experiences?archived=1");
  }

  await prisma.package.delete({ where: { id } });
  refreshPublic(pkg.slug);
  refreshAdmin();
  redirect("/admin/experiences?deleted=1");
}
