import { NextResponse } from "next/server";
import { authorizeBot } from "@/lib/bot-api";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StatusBody = {
  status?: "connecting" | "connected" | "disconnected" | "logged_out";
  qr?: string | null;
  phone?: string | null;
  igStatus?: "not_configured" | "configured" | "connected" | "login_required" | "error";
};

async function getValue(key: string): Promise<string> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value || "";
}

async function setValue(key: string, value: string): Promise<void> {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function GET(req: Request) {
  if (!authorizeBot(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    waStatus: (await getValue("wa_status")) || "disconnected",
    waQr: await getValue("wa_qr"),
    waPhone: await getValue("wa_phone"),
    igCookies: await getValue("ig_cookies"),
    igStatus: (await getValue("ig_status")) || "not_configured",
  });
}

export async function POST(req: Request) {
  if (!authorizeBot(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as StatusBody | null;
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  if (body.status) await setValue("wa_status", body.status);
  if (body.phone !== undefined) await setValue("wa_phone", body.phone || "");
  if (body.qr !== undefined) {
    const qr = body.qr || "";
    if (qr && !qr.startsWith("data:image/")) {
      return NextResponse.json({ error: "QR must be a data URL" }, { status: 400 });
    }
    await setValue("wa_qr", qr);
  }
  if (body.igStatus) await setValue("ig_status", body.igStatus);
  await setValue("wa_updated_at", String(Date.now()));
  return NextResponse.json({ ok: true });
}
