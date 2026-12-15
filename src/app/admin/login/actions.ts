"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkCredentials, setAdminSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export type LoginState = { error?: string };

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local";

  const limited = rateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  if (!limited.ok) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email address and password." };
  }

  if (!checkCredentials(parsed.data.email, parsed.data.password)) {
    return { error: "Those details don't match our records." };
  }

  await setAdminSession();
  redirect("/admin");
}
