import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { leadInputSchema } from "@/lib/validation";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { notifyOwner } from "@/lib/meta";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limited = rateLimit(`lead:${clientIp(req)}`, 10, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many messages. Please try again shortly or WhatsApp us." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = leadInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your details." },
      { status: 400 }
    );
  }
  const input = parsed.data;

  const lead = await prisma.lead.create({
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email || null,
      channel: input.channel || "website",
      interest: input.interest || null,
      stage: "new",
      pax: input.pax ?? null,
      travelDate: input.travelDate || null,
      notes: input.notes || null,
    },
  });

  await notifyOwner(
    [
      "📩 New website enquiry",
      "",
      `${input.name} · ${input.phone}`,
      input.interest ? `Interested in: ${input.interest}` : "Custom trip",
      input.pax ? `${input.pax} guests` : "",
      input.travelDate ? `Date: ${input.travelDate}` : "",
      input.notes ? `"${input.notes.slice(0, 300)}"` : "",
      "",
      `CRM: ${site.adminUrl}/admin/leads`,
    ]
      .filter(Boolean)
      .join("\n")
  );

  return NextResponse.json({ ok: true, id: lead.id });
}
