"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { isValidIndianPhone, normalizePhone } from "@/lib/validation";

const optionalNumber = (min: number, max: number) =>
  z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    z.coerce.number().int().min(min).max(max).optional()
  );

const leadSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(80),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((value) => !value || isValidIndianPhone(value), "Enter a valid Indian mobile number")
    .transform((value) => (value ? normalizePhone(value) : "")),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  channel: z.enum(["website", "whatsapp", "instagram", "phone", "walkin"]),
  interest: z.string().trim().max(140).optional().or(z.literal("")),
  stage: z.enum(["new", "contacted", "quoted", "won", "lost"]),
  pax: optionalNumber(1, 50),
  travelDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date")
    .optional()
    .or(z.literal("")),
  budget: optionalNumber(0, 10000000),
  value: optionalNumber(0, 10000000),
  notes: z.string().trim().max(3000).optional().or(z.literal("")),
});

function readForm(formData: FormData) {
  return {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    channel: formData.get("channel"),
    interest: formData.get("interest"),
    stage: formData.get("stage"),
    pax: formData.get("pax"),
    travelDate: formData.get("travelDate"),
    budget: formData.get("budget"),
    value: formData.get("value"),
    notes: formData.get("notes"),
  };
}

function refreshLead(id?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  if (id) revalidatePath(`/admin/leads/${id}`);
}

export async function createLead(
  _prev: { error?: string; ok?: boolean },
  formData: FormData
): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin();
  const parsed = leadSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check the details." };
  }
  const input = parsed.data;

  const lead = await prisma.lead.create({
    data: {
      name: input.name,
      phone: input.phone || null,
      email: input.email || null,
      channel: input.channel,
      interest: input.interest || null,
      stage: input.stage,
      pax: input.pax ?? null,
      travelDate: input.travelDate || null,
      budget: input.budget ?? null,
      value: input.value ?? null,
      notes: input.notes || null,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  redirect(`/admin/leads/${lead.id}`);
}

export async function updateLead(
  _prev: { error?: string; ok?: boolean },
  formData: FormData
): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Lead not found." };

  const parsed = leadSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check the details." };
  }
  const input = parsed.data;

  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) return { error: "Lead not found." };

  await prisma.lead.update({
    where: { id },
    data: {
      name: input.name,
      phone: input.phone || null,
      email: input.email || null,
      channel: input.channel,
      interest: input.interest || null,
      stage: input.stage,
      pax: input.pax ?? null,
      travelDate: input.travelDate || null,
      budget: input.budget ?? null,
      value: input.value ?? null,
      notes: input.notes || null,
    },
  });

  refreshLead(id);
  return { ok: true };
}

export async function setLeadStage(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const stage = String(formData.get("stage") || "");
  if (!id || !["new", "contacted", "quoted", "won", "lost"].includes(stage)) return;
  await prisma.lead.update({ where: { id }, data: { stage } });
  refreshLead(id);
}

export async function deleteLead(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.lead.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  redirect("/admin/leads");
}
