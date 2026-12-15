import type { Metadata } from "next";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDollarSign,
  Database,
  Globe2,
  Instagram,
  MessageCircle,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { site } from "@/lib/site";
import { activePaymentGateway } from "@/lib/payment-gateway";
import { payuMode } from "@/lib/payu";
import { PageHeader, SectionCard } from "@/components/admin/ui";
import { CopyButton } from "@/components/admin/CopyButton";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

function configured(...values: Array<string | undefined>) {
  return values.every((value) => Boolean(value && value.trim()));
}

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] ${
        ok ? "bg-sage/25 text-forest" : "bg-gold/20 text-forest"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-forest" : "bg-clay"}`} />
      {ok ? "Connected" : "Needs keys"}
    </span>
  );
}

export default async function AdminSettingsPage() {
  const [packages, guides, bookings, leads, conversations, messages, payments] =
    await Promise.all([
      prisma.package.count(),
      prisma.guide.count(),
      prisma.booking.count(),
      prisma.lead.count(),
      prisma.conversation.count(),
      prisma.message.count(),
      prisma.payment.count(),
    ]);

  const paymentGateway = activePaymentGateway();
  const razorpayOk = configured(process.env.RAZORPAY_KEY_ID, process.env.RAZORPAY_KEY_SECRET);
  const razorpayWebhookOk = configured(process.env.RAZORPAY_WEBHOOK_SECRET);
  const payuOk = configured(process.env.PAYU_KEY, process.env.PAYU_SALT);
  const payuEnvironment = payuMode();
  const whatsappOk = configured(
    process.env.WHATSAPP_TOKEN,
    process.env.WHATSAPP_PHONE_NUMBER_ID
  );
  const instagramOk = configured(process.env.IG_ACCESS_TOKEN, process.env.IG_USER_ID);
  const metaSecretOk = configured(process.env.META_APP_SECRET);
  const httpsOk = site.url.startsWith("https://");
  const starterPassword = process.env.ADMIN_PASSWORD === "Mankulam@Munnar2026";
  const sessionSecretOk =
    configured(process.env.SESSION_SECRET) &&
    (process.env.SESSION_SECRET || "").length >= 32 &&
    !(process.env.SESSION_SECRET || "").startsWith("dev-only");

  const webhooks = [
    {
      label: "WhatsApp Cloud API",
      url: `${site.url}/api/whatsapp/webhook`,
      verify: `Hub verify token: ${process.env.WHATSAPP_VERIFY_TOKEN || "not set"}`,
      note: "Subscribe to messages.",
    },
    {
      label: "Instagram Messaging",
      url: `${site.url}/api/instagram/webhook`,
      verify: `Hub verify token: ${process.env.IG_VERIFY_TOKEN || "not set"}`,
      note: "Subscribe to messages and comments.",
    },
    {
      label: "PayU callback",
      url: `${site.url}/api/payments/payu/callback`,
      verify: "SHA-512 response hash verified",
      note: "Sent automatically as surl/furl with every PayU checkout.",
    },
    {
      label: "Razorpay",
      url: `${site.url}/api/payments/webhook`,
      verify: "Signature: X-Razorpay-Signature",
      note: "Events: payment.captured, payment.failed, order.paid.",
    },
    {
      label: "Health check",
      url: `${site.url}/api/health`,
      verify: "No auth",
      note: "Use for uptime monitors and deploy checks.",
    },
  ];

  const checklist = [
    {
      ok: httpsOk,
      title: "Public URL set to the live domain",
      body: `Current value: ${site.url}. Set APP_URL and NEXT_PUBLIC_APP_URL to https://mankulam.online in production.`,
    },
    {
      ok: !starterPassword,
      title: "Admin password changed",
      body: starterPassword
        ? "You are still using the starter password from .env. Change ADMIN_PASSWORD before going live."
        : "A custom owner password is set in the environment.",
    },
    {
      ok: sessionSecretOk,
      title: "Strong session secret",
      body: sessionSecretOk
        ? "Sessions are signed with a long, custom secret."
        : "Set SESSION_SECRET to a random 32+ character string and restart.",
    },
    {
      ok: payuOk,
      title: "PayU hosted checkout",
      body: payuOk
        ? `Key and salt detected in ${payuEnvironment === "live" ? "live" : "test"} mode. The callback is generated automatically.`
        : "Add PAYU_KEY and PAYU_SALT from the PayU dashboard, then set PAYU_ENV to test or live.",
    },
    {
      ok: razorpayOk && razorpayWebhookOk,
      title: "Razorpay orders & webhook",
      body: razorpayOk
        ? "API keys detected. Add a webhook secret and endpoint in the Razorpay dashboard."
        : "Add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET.",
    },
    {
      ok: whatsappOk,
      title: "WhatsApp Cloud API",
      body: whatsappOk
        ? "Access token and phone number ID detected. Point the webhook at the URL below."
        : "Add WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID from Meta.",
    },
    {
      ok: instagramOk,
      title: "Instagram Messaging",
      body: instagramOk
        ? "Instagram credentials detected. Enable messaging and comment webhooks."
        : "Add IG_ACCESS_TOKEN and IG_USER_ID from the Instagram app.",
    },
    {
      ok: metaSecretOk,
      title: "Meta webhook signatures",
      body: metaSecretOk
        ? "META_APP_SECRET is set, so webhook signatures are verified."
        : "Set META_APP_SECRET so WhatsApp and Instagram webhooks reject forged requests.",
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Keep the machine running."
        description="Integration status, webhook URLs and the final checks before mankulam.online goes live."
      />

      <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {[
          {
            title: "Razorpay",
            icon: CircleDollarSign,
            ok: razorpayOk,
            lines: [
              razorpayOk ? "API keys present" : "Missing API keys",
              razorpayWebhookOk ? "Webhook secret present" : "Missing webhook secret",
              paymentGateway === "razorpay" ? "Active gateway" : "Standby / not selected",
              `Advance: ${site.advancePercent}%`,
            ],
          },
          {
            title: "PayU",
            icon: CircleDollarSign,
            ok: payuOk,
            lines: [
              payuOk ? "Key & salt present" : "Missing key or salt",
              payuEnvironment === "live" ? "Live mode" : "Test mode",
              paymentGateway === "payu" ? "Active gateway" : "Standby / not selected",
            ],
          },
          {
            title: "WhatsApp",
            icon: MessageCircle,
            ok: whatsappOk,
            lines: [
              whatsappOk ? "Cloud API token present" : "Missing access token",
              process.env.WHATSAPP_PHONE_NUMBER_ID
                ? "Phone number ID present"
                : "Missing phone number ID",
              metaSecretOk ? "Signature secret set" : "No signature secret",
            ],
          },
          {
            title: "Instagram",
            icon: Instagram,
            ok: instagramOk,
            lines: [
              instagramOk ? "Access token present" : "Missing access token",
              process.env.IG_USER_ID ? "IG user ID present" : "Missing IG user ID",
              metaSecretOk ? "Signature secret set" : "No signature secret",
            ],
          },
          {
            title: "Website chat",
            icon: Globe2,
            ok: true,
            lines: [
              "Always on — no keys needed",
              "Replies appear in this inbox",
              "No Meta approval required",
            ],
          },
        ].map((integration) => (
          <div key={integration.title} className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <integration.icon className="h-4 w-4 text-clay" />
                <h2 className="text-[0.85rem] font-semibold text-forest">{integration.title}</h2>
              </div>
              <StatusDot ok={integration.ok} />
            </div>
            <ul className="mt-4 space-y-1.5 text-[10px] leading-5 text-moss">
              {integration.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard title="Webhook endpoints">
          <div className="divide-y divide-forest/10">
            {webhooks.map((webhook) => (
              <div key={webhook.label} className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[0.8rem] font-semibold text-forest">{webhook.label}</p>
                  <CopyButton value={webhook.url} />
                </div>
                <p className="mt-1 break-all font-mono text-[10px] leading-5 text-clay">
                  {webhook.url}
                </p>
                <p className="mt-1 text-[9px] leading-4 text-moss">
                  {webhook.verify} · {webhook.note}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Business profile">
          <dl className="space-y-3 p-5 text-[11px]">
            {[
              ["Name", site.fullName],
              ["Phone", site.phoneDisplay],
              ["Email", site.email],
              ["Address", site.address],
              ["Domain", site.domain],
              ["Instagram", site.instagram.replace("https://instagram.com/", "@")],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[8px] font-bold uppercase tracking-[0.13em] text-moss">{label}</dt>
                <dd className="mt-0.5 break-words text-forest">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-forest/10 px-5 py-3 text-[9px] leading-4 text-moss">
            These values come from environment variables. Edit <span className="font-mono">.env</span>{" "}
            and restart the app to change them.
          </p>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <SectionCard title="Go-live checklist">
          <ol className="divide-y divide-forest/10">
            {checklist.map((item) => (
              <li key={item.title} className="flex items-start gap-3 px-5 py-3.5">
                {item.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                )}
                <div>
                  <p className="text-[0.78rem] font-semibold text-forest">{item.title}</p>
                  <p className="mt-0.5 text-[10px] leading-5 text-moss">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </SectionCard>

        <div className="space-y-4">
          <SectionCard title="Data snapshot">
            <div className="grid grid-cols-2 gap-3 p-5">
              {[
                ["Experiences", packages],
                ["Guides", guides],
                ["Bookings", bookings],
                ["Leads", leads],
                ["Conversations", conversations],
                ["Messages", messages],
                ["Payments", payments],
                ["Database", "SQLite"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-cream-deep/40 p-3">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-moss">{label}</p>
                  <p className="mt-1 font-display text-xl text-forest">{value}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Running notes">
            <div className="space-y-3 p-5 text-[10px] leading-5 text-moss">
              <p className="flex items-start gap-2">
                <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                Webhook verification requires a public HTTPS URL. Use a temporary tunnel for
                local Meta testing, or deploy to the VPS first.
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                Keep <span className="font-mono">.env</span> out of git. Back up{" "}
                <span className="font-mono">prisma/dev.db</span> regularly.
              </p>
              <p className="flex items-start gap-2">
                <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                SQLite is fine for a single VPS. Do not run multiple app replicas against the
                same file.
              </p>
              <p className="flex items-start gap-2">
                <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                After changing env values, restart the process:{" "}
                <span className="font-mono">npm run build &amp;&amp; npm start</span>.
              </p>
            </div>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
