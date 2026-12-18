import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { feedbackInputSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { notifyOwner } from "@/lib/meta";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limited = rateLimit(`feedback:${clientIp(req)}`, 5, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many reviews. Please try again later or message us on WhatsApp." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill this hidden field, people don't.
  if (typeof body === "object" && body !== null && "company" in body && body.company) {
    return NextResponse.json({ ok: true });
  }

  const parsed = feedbackInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your review." },
      { status: 400 }
    );
  }
  const input = parsed.data;

  const pkg = input.packageSlug
    ? await prisma.package.findUnique({
        where: { slug: input.packageSlug },
        select: { id: true, title: true, active: true },
      })
    : null;

  const feedback = await prisma.feedback.create({
    data: {
      name: input.name,
      location: input.location || null,
      rating: input.rating,
      message: input.message,
      packageId: pkg?.active ? pkg.id : null,
      status: "pending",
      source: "website",
    },
  });

  await notifyOwner(
    [
      "⭐ New guest feedback — waiting for approval",
      "",
      `${input.name}${input.location ? ` · ${input.location}` : ""} · ${input.rating}/5`,
      pkg?.active ? `Experience: ${pkg.title}` : "General trip",
      `"${input.message.slice(0, 400)}"`,
      "",
      `Approve it here: ${site.adminUrl}/admin/feedback`,
    ].join("\n")
  );

  return NextResponse.json({ ok: true, id: feedback.id });
}
