import { CheckCircle2, QrCode, Smartphone } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader, SectionCard } from "@/components/admin/ui";
import { saveInstagramCookies } from "./actions";

export const dynamic = "force-dynamic";

const waTone: Record<string, string> = {
  connected: "bg-sage/30 text-forest",
  connecting: "bg-gold/20 text-forest",
  disconnected: "bg-cream-deep text-moss",
  logged_out: "bg-clay/10 text-clay",
};

export default async function AdminChannelsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const keys = ["wa_status", "wa_qr", "wa_phone", "wa_updated_at", "ig_cookies", "ig_status"];
  const rows = await Promise.all(keys.map((key) => prisma.setting.findUnique({ where: { key } })));
  const value = Object.fromEntries(keys.map((key, i) => [key, rows[i]?.value || ""]));

  const waStatus = value.wa_status || "disconnected";
  const igStatus = value.ig_status || "not_configured";
  const updated = value.wa_updated_at
    ? new Date(
        /^\d+$/.test(value.wa_updated_at)
          ? Number(value.wa_updated_at)
          : value.wa_updated_at
      )
    : null;

  return (
    <>
      <PageHeader
        eyebrow="CRM · Channels"
        title="Connect your channels"
        description="Link WhatsApp by scanning a QR, and give the Instagram Web bot the cookies it needs to read your messages."
      />

      {saved && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-sage/20 px-4 py-3 text-xs font-semibold text-forest">
          <CheckCircle2 className="h-4 w-4" /> Saved.
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <SectionCard title="WhatsApp Web">
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-forest">
                <Smartphone className="h-4 w-4" /> {value.wa_phone || "Not linked"}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                  waTone[waStatus] || waTone.disconnected
                }`}
              >
                {waStatus.replace("_", " ")}
              </span>
            </div>

            {waStatus === "connecting" && value.wa_qr ? (
              <div className="rounded-2xl border border-forest/10 bg-white p-4 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value.wa_qr}
                  alt="WhatsApp linking QR code"
                  className="mx-auto h-56 w-56"
                />
                <p className="mt-3 text-[11px] leading-5 text-moss">
                  Scan with WhatsApp → Settings → Linked devices → Link a device.
                </p>
              </div>
            ) : (
              <p className="text-[0.82rem] leading-6 text-moss">
                {waStatus === "connected"
                  ? "This number is linked. Messages appear in Inbox and replies are sent from this phone."
                  : "Start the bot service to generate a QR code. It will appear here automatically."}
              </p>
            )}

            <div className="rounded-xl bg-cream-deep/60 p-4 text-[11px] leading-6 text-moss">
              <p className="font-semibold text-forest">Start / view the bot</p>
              <code className="mt-1 block break-all">docker compose up -d --build bot</code>
              <code className="mt-1 block break-all">docker logs -f mankulam-bot</code>
            </div>
            {updated && !Number.isNaN(updated.getTime()) && (
              <p className="text-[10px] text-moss">
                Last update: {updated.toLocaleString("en-IN")}
              </p>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Instagram Web">
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-forest">
                <QrCode className="h-4 w-4" /> Browser session
              </span>
              <span className="rounded-full bg-cream-deep px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-moss">
                {igStatus.replace("_", " ")}
              </span>
            </div>

            <p className="text-[0.82rem] leading-6 text-moss">
              Log into Instagram in a browser, export your cookies as a JSON array
              (a browser cookie editor extension can do this), and paste them below.
              The Web bot uses them to read and reply to DMs.
            </p>

            <form action={saveInstagramCookies} className="space-y-3">
              <textarea
                name="cookies"
                rows={8}
                defaultValue={value.ig_cookies}
                placeholder='[{"name":"sessionid","value":"...","domain":".instagram.com","path":"/"}]'
                className="field resize-y font-mono text-[11px]"
              />
              <button type="submit" className="btn btn-primary px-4 py-2.5 text-xs">
                Save cookies
              </button>
            </form>

            <p className="rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] leading-5 text-clay">
              Unofficial method. Instagram can expire these cookies or restrict the
              account — re-export them when the bot stops receiving messages.
            </p>
          </div>
        </SectionCard>
      </div>
    </>
  );
}
