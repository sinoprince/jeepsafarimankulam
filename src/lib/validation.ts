import { z } from "zod";

export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function isValidIndianPhone(input: string): boolean {
  const p = normalizePhone(input);
  return /^[6-9]\d{9}$/.test(p);
}

export function isValidTravelDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const max = new Date();
  max.setFullYear(max.getFullYear() + 2);
  return d >= today && d <= max;
}

const phoneField = z
  .string()
  .trim()
  .min(10, "Enter your mobile number")
  .max(20)
  .transform(normalizePhone)
  .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit mobile number");

const emailField = z
  .string()
  .trim()
  .max(140)
  .email("Enter a valid email")
  .optional()
  .or(z.literal(""));

export const bookingInputSchema = z.object({
  packageSlug: z.string().trim().min(1, "Choose an experience"),
  guideId: z.string().trim().optional().or(z.literal("")),
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: phoneField,
  email: emailField,
  travelDate: z.string().refine(isValidTravelDate, "Choose a valid date"),
  slot: z.string().trim().max(40).optional().or(z.literal("")),
  adults: z.coerce.number().int().min(1).max(30),
  children: z.coerce.number().int().min(0).max(20),
  jeeps: z.coerce.number().int().min(1).max(6),
  pickup: z.string().trim().max(160).optional().or(z.literal("")),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
  payOption: z.enum(["full", "advance", "onsite"]),
});

export type BookingInput = z.infer<typeof bookingInputSchema>;

export const leadInputSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: phoneField,
  email: emailField,
  interest: z.string().trim().max(120).optional().or(z.literal("")),
  pax: z.coerce.number().int().min(1).max(50).optional(),
  travelDate: z.string().trim().max(20).optional().or(z.literal("")),
  notes: z.string().trim().max(800).optional().or(z.literal("")),
  channel: z.enum(["website", "whatsapp", "instagram", "phone", "walkin"]).optional(),
});

export const feedbackInputSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  location: z.string().trim().max(80).optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5),
  message: z
    .string()
    .trim()
    .min(20, "Tell us a little more — at least 20 characters")
    .max(1000),
  packageSlug: z.string().trim().max(120).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const packageFormSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes"),
  category: z.enum(["jeep", "tour", "trek", "guide"]),
  summary: z.string().trim().min(8).max(300),
  description: z.string().trim().min(20).max(4000),
  location: z.string().trim().min(2).max(120),
  duration: z.string().trim().min(2).max(60),
  pricePerPerson: z.coerce.number().int().min(0).max(1000000).optional(),
  pricePerJeep: z.coerce.number().int().min(0).max(1000000).optional(),
  maxGuests: z.coerce.number().int().min(1).max(30),
  highlights: z.string().max(2000).optional(),
  includes: z.string().max(2000).optional(),
  excludes: z.string().max(2000).optional(),
  image: z.string().trim().max(300),
  featured: z.coerce.boolean().optional(),
  active: z.coerce.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
});
