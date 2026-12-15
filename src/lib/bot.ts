import { prisma } from "@/lib/db";
import { parseTravelDate, formatDateLong } from "@/lib/dates";
import { notifyOwner, sendChannelMessage } from "@/lib/meta";
import {
  amountDueFor,
  bookingRef,
  computeAmount,
  formatINR,
  priceLabel,
} from "@/lib/money";
import { site } from "@/lib/site";
import { normalizePhone } from "@/lib/validation";

export type BotChannel = "whatsapp" | "instagram" | "website";

type SessionData = {
  packageSlug?: string;
  travelDate?: string;
  pax?: number;
  name?: string;
  phone?: string;
};

type BotResult = {
  messages: string[];
  state?: string;
  data?: SessionData;
  pause?: boolean;
};

type InboundMessage = {
  channel: BotChannel;
  senderId: string;
  senderName?: string | null;
  text: string;
  externalId?: string;
};

const channelLabel: Record<BotChannel, string> = {
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  website: "Website chat",
};

const MENU = `Namaskaram! Welcome to Mankulam Jeep Safari & Tours, Munnar. 🌿

What would you like to do?

1. Jeep safaris & prices
2. Book a trip
3. Local guides & treks
4. Pay / booking status
5. Talk to a human
6. Contact & location

Reply with a number, or just tell us what you have in mind.`;

function lines(items: string[]): string {
  return items.filter(Boolean).join("\n");
}

function matches(text: string, words: string[]): boolean {
  return words.some((word) =>
    new RegExp(`(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`, "i").test(
      text
    )
  );
}

function parseData(raw: string): SessionData {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function activePackages() {
  return prisma.package.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    take: 9,
  });
}

async function packageMenu(): Promise<string> {
  const packages = await activePackages();
  if (!packages.length) {
    return `Our experiences are being updated. Please WhatsApp us on ${site.phoneDisplay} and we'll help right away.`;
  }
  return lines([
    "Our most-loved experiences 🌄",
    "",
    ...packages.map(
      (p, i) => `${i + 1}. ${p.title}\n   ${priceLabel(p)} · ${p.duration}`
    ),
    "",
    `Reply with a number to book, or browse everything at ${site.url}/experiences`,
  ]);
}

async function jeepMenu(): Promise<string> {
  const packages = await prisma.package.findMany({
    where: { active: true, category: "jeep" },
    orderBy: [{ sortOrder: "asc" }],
    take: 6,
  });
  return lines([
    "Jeep safaris 🚙 — private 4×4, local driver, hotel pickup.",
    "",
    ...packages.map(
      (p, i) => `${i + 1}. ${p.title}\n   ${p.duration} · ${priceLabel(p)}`
    ),
    "",
    `Full routes & photos: ${site.url}/jeep-safari`,
    'Reply 2 or "BOOK" to reserve.',
  ]);
}

async function toursMenu(): Promise<string> {
  const packages = await prisma.package.findMany({
    where: { active: true, category: { in: ["tour", "trek"] } },
    orderBy: [{ sortOrder: "asc" }],
    take: 8,
  });
  return lines([
    "Guided tours & treks 🥾",
    "",
    ...packages.map((p) => `• ${p.title} — ${priceLabel(p)} (${p.duration})`),
    "",
    `See the full collection: ${site.url}/experiences`,
    "Reply 5 to speak with a human, or BOOK to reserve.",
  ]);
}

async function guideMenu(): Promise<string> {
  const guides = await prisma.guide.findMany({
    where: { active: true },
    orderBy: { experience: "desc" },
    take: 4,
  });
  return lines([
    "Local guides 🧭",
    "English, Malayalam & Tamil speaking guides who grew up around Munnar.",
    "",
    ...guides.map(
      (g) =>
        `• ${g.name} — ${g.experience} yrs · ${g.languages.split(",")[0]?.trim()} · ${formatINR(g.ratePerDay)}/day`
    ),
    "",
    "We can add a guide to any jeep safari or tour. Tell us your dates and we'll match you.",
    `More: ${site.url}/guides`,
  ]);
}

async function startBooking(data: SessionData): Promise<BotResult> {
  const packages = await activePackages();
  if (!packages.length) {
    return {
      messages: [`Our booking desk is available on WhatsApp ${site.phoneDisplay}. Please message us there.`],
      state: "main",
    };
  }
  return {
    messages: [
      lines([
        "Let's plan your trip. 🌄",
        "",
        "Which experience would you like?",
        "",
        ...packages.map((p, i) => `${i + 1}. ${p.title} — ${priceLabel(p)}`),
        "",
        "Reply with the number.",
      ]),
    ],
    state: "book_package",
    data,
  };
}

async function createBookingFromSession(
  ctx: { channel: BotChannel; senderId: string; senderName?: string | null },
  data: SessionData
): Promise<BotResult> {
  const pkg = data.packageSlug
    ? await prisma.package.findUnique({ where: { slug: data.packageSlug } })
    : null;

  if (!pkg || !data.travelDate || !data.name) {
    return {
      messages: [
        "Something went wrong while saving your request. Please message us directly on WhatsApp " +
          `${site.phoneDisplay} or try again with MENU.`,
      ],
      state: "main",
      data: {},
    };
  }

  const pax = Math.max(1, Math.min(30, data.pax || 1));
  const jeeps = pkg.pricePerJeep
    ? Math.max(1, Math.ceil(pax / Math.max(1, pkg.maxGuests)))
    : 1;
  const amount = computeAmount(pkg, { adults: pax, children: 0, jeeps });
  const due = amountDueFor(amount, "advance", site.advancePercent);
  const ref = bookingRef();
  const phone =
    data.phone ||
    (ctx.channel === "whatsapp" ? normalizePhone(ctx.senderId) || ctx.senderId : "");
  const name = data.name.trim().slice(0, 80);

  await prisma.booking.create({
    data: {
      ref,
      packageId: pkg.id,
      name,
      phone,
      travelDate: data.travelDate,
      adults: pax,
      children: 0,
      jeeps,
      amount,
      amountDue: due,
      payOption: "advance",
      paymentStatus: "unpaid",
      status: "pending",
      source: ctx.channel,
      notes: `Created from ${channelLabel[ctx.channel]} bot`,
    },
  });

  await prisma.lead.create({
    data: {
      name,
      phone,
      channel: ctx.channel,
      interest: pkg.title,
      stage: "new",
      pax,
      travelDate: data.travelDate,
      value: amount,
      notes: `Booking ${ref} · ${pkg.title} · ${formatDateLong(data.travelDate)} · ${pax} guests`,
    },
  });

  await prisma.conversation.updateMany({
    where: { channel: ctx.channel, externalId: ctx.senderId },
    data: { displayName: name },
  });

  const payUrl = `${site.url}/pay/${ref}`;
  const firstName = name.split(" ")[0];

  const confirmation = lines([
    `✅ Request received, ${firstName}!`,
    "",
    `Booking: ${ref}`,
    `Experience: ${pkg.title}`,
    `Date: ${formatDateLong(data.travelDate)}`,
    `Guests: ${pax}${pkg.pricePerJeep ? ` · ${jeeps} jeep${jeeps > 1 ? "s" : ""}` : ""}`,
    `Total: ${formatINR(amount)}`,
    `Advance (${site.advancePercent}%): ${formatINR(due)}`,
    "",
    "Pay securely by UPI / card / netbanking:",
    payUrl,
    "",
    "Or reply 5 to speak with our team. We'll confirm your pickup time on WhatsApp.",
  ]);

  await notifyOwner(
    lines([
      `🆕 New booking request — ${channelLabel[ctx.channel]}`,
      "",
      `${ref} · ${name} · ${phone || ctx.senderId}`,
      `${pkg.title}`,
      `${formatDateLong(data.travelDate)} · ${pax} guests · ${formatINR(amount)}`,
      "",
      `Open CRM: ${site.url}/admin/bookings`,
    ])
  );

  return { messages: [confirmation], state: "main", data: {} };
}

async function route(ctx: {
  channel: BotChannel;
  senderId: string;
  senderName?: string | null;
  text: string;
  state: string;
  data: SessionData;
}): Promise<BotResult> {
  const raw = ctx.text.trim();
  const text = raw.toLowerCase();
  const data = { ...ctx.data };

  if (/^(menu|start|home|cancel|reset|0)$/i.test(text)) {
    return { messages: [MENU], state: "main", data: {} };
  }

  if (ctx.state === "book_package") {
    const packages = await activePackages();
    let selected = null as (typeof packages)[number] | null;

    if (/^\d+$/.test(text)) {
      selected = packages[Number(text) - 1] || null;
    } else {
      selected =
        packages.find(
          (p) =>
            p.slug === text ||
            p.title.toLowerCase().includes(text) ||
            text.includes(p.title.toLowerCase())
        ) || null;
    }

    if (!selected) {
      return {
        messages: [
          "I didn't catch that. Please reply with the number of the experience you'd like:\n\n" +
            packages.map((p, i) => `${i + 1}. ${p.title}`).join("\n"),
        ],
        state: "book_package",
        data,
      };
    }

    return {
      messages: [
        lines([
          `Great choice — ${selected.title} 🌄`,
          `${priceLabel(selected)} · ${selected.duration}`,
          "",
          "1) What date would you like to travel?",
          "Reply like 25-12-2026 (DD-MM-YYYY).",
        ]),
      ],
      state: "book_date",
      data: { ...data, packageSlug: selected.slug },
    };
  }

  if (ctx.state === "book_date") {
    const parsed = parseTravelDate(raw);
    if (!parsed) {
      return {
        messages: [
          "That date doesn't look right (or it's in the past). Please send it as DD-MM-YYYY, for example 25-12-2026.",
        ],
        state: "book_date",
        data,
      };
    }
    return {
      messages: [`Lovely — ${formatDateLong(parsed)}. How many people in total (including children)?`],
      state: "book_pax",
      data: { ...data, travelDate: parsed },
    };
  }

  if (ctx.state === "book_pax") {
    const pax = Number((raw.match(/\d+/) || [])[0]);
    if (!pax || pax < 1 || pax > 30) {
      return {
        messages: ["Please reply with the number of guests (between 1 and 30)."],
        state: "book_pax",
        data,
      };
    }
    return {
      messages: ["Perfect. What name should we put on the booking?"],
      state: "book_name",
      data: { ...data, pax },
    };
  }

  if (ctx.state === "book_name") {
    if (raw.length < 2 || /^\d+$/.test(raw)) {
      return {
        messages: ["Please send the name for the booking (at least 2 characters)."],
        state: "book_name",
        data,
      };
    }
    const name = raw.slice(0, 80);
    const senderPhone = normalizePhone(ctx.senderId);
    const phone = data.phone || (ctx.channel === "whatsapp" ? senderPhone : "");

    if (phone) {
      return createBookingFromSession(ctx, { ...data, name, phone });
    }
    return {
      messages: [
        "Thank you. What's the best mobile number to reach you on? (10-digit Indian number)",
      ],
      state: "book_phone",
      data: { ...data, name },
    };
  }

  if (ctx.state === "book_phone") {
    const phone = normalizePhone(raw);
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return {
        messages: ["That doesn't look like a valid Indian mobile number. Please send 10 digits, e.g. 9497178403."],
        state: "book_phone",
        data,
      };
    }
    return createBookingFromSession(ctx, { ...data, phone });
  }

  if (ctx.state === "await_ref") {
    const refMatch = raw.match(/mkl[- ]?[a-z0-9]+/i);
    if (!refMatch) {
      return {
        messages: [
          `Please send your booking reference (it looks like MKL-XXXXXX), or view your booking at ${site.url}/pay`,
        ],
        state: "await_ref",
        data,
      };
    }
    const ref = refMatch[0].replace(/\s/g, "").toUpperCase();
    const booking = await prisma.booking.findUnique({ where: { ref } });
    if (!booking) {
      return {
        messages: [
          "I couldn't find that reference. Please check the spelling, or message our team on " +
            site.phoneDisplay,
        ],
        state: "await_ref",
        data,
      };
    }

    const payUrl = `${site.url}/pay/${booking.ref}`;
    const payLine =
      booking.paymentStatus === "paid"
        ? "Your booking is paid in full. Thank you! 🌿"
        : booking.paymentStatus === "advance_paid"
          ? `Advance received. Balance ${formatINR(booking.amount - booking.amountDue)} can be paid at pickup.`
          : `Amount due now: ${formatINR(booking.amountDue)}`;

    return {
      messages: [
        lines([
          `Booking ${booking.ref}`,
          `${booking.travelDate} · ${booking.adults + booking.children} guests`,
          `Status: ${booking.status} · Payment: ${booking.paymentStatus.replace("_", " ")}`,
          "",
          payLine,
          "",
          `View / pay: ${payUrl}`,
        ]),
      ],
      state: "main",
      data: {},
    };
  }

  // ---- main menu / free text intents ---------------------------------------

  if (/^1$/.test(text) || matches(text, ["packages", "package", "prices", "price", "rate", "rates", "cost"])) {
    return { messages: [await packageMenu()], state: "main", data };
  }

  if (/^2$/.test(text) || matches(text, ["book", "booking", "reserve", "reservation", "availability"])) {
    return startBooking(data);
  }

  if (/^3$/.test(text) || matches(text, ["guide", "guides", "trek", "trekking", "hike"])) {
    return { messages: [await guideMenu()], state: "main", data };
  }

  if (/^4$/.test(text) || matches(text, ["pay", "payment", "paid", "upi", "advance", "gpay", "refund"])) {
    return {
      messages: [
        lines([
          "💳 Payment & booking status",
          "",
          "We accept UPI, cards and netbanking through our secure checkout, or cash at pickup.",
          `A ${site.advancePercent}% advance confirms your booking.`,
          "",
          "Send your booking reference (MKL-XXXXXX) and I'll pull it up, or open:",
          `${site.url}/pay`,
        ]),
      ],
      state: "await_ref",
      data,
    };
  }

  if (/^5$/.test(text) || matches(text, ["human", "agent", "owner", "staff", "person", "talk", "call"])) {
    await notifyOwner(
      lines([
        `🙋 Human requested — ${channelLabel[ctx.channel]}`,
        `${ctx.senderName || "Guest"} (${ctx.senderId})`,
        `Last message: ${raw.slice(0, 400)}`,
        "",
        `Reply in CRM: ${site.url}/admin/inbox`,
      ])
    );
    return {
      messages: [
        lines([
          "Of course — I've let our team know. 🙏",
          `Someone will reply here shortly. For anything urgent, call or WhatsApp ${site.phoneDisplay}.`,
          "",
          `Meanwhile you can browse ${site.url}/experiences`,
        ]),
      ],
      state: "main",
      data: {},
      pause: true,
    };
  }

  if (/^6$/.test(text) || matches(text, ["contact", "location", "address", "phone", "email", "where", "map", "reach"])) {
    return {
      messages: [
        lines([
          "📍 Mankulam Jeep Safari & Tours",
          site.address,
          "",
          `Phone / WhatsApp: ${site.phoneDisplay}`,
          `Email: ${site.email}`,
          "",
          "Open daily · 6:00 am – 8:00 pm",
          `Map: https://maps.google.com/?q=${encodeURIComponent("Mankulam, Munnar, Kerala")}`,
          `Website: ${site.url}`,
        ]),
      ],
      state: "main",
      data,
    };
  }

  if (matches(text, ["jeep", "safari", "offroad", "off-road", "kolukkumalai", "4x4", "sunrise"])) {
    return { messages: [await jeepMenu()], state: "main", data };
  }

  if (matches(text, ["tour", "trip", "honeymoon", "family", "itinerary", "sightseeing"])) {
    return { messages: [await toursMenu()], state: "main", data };
  }

  if (matches(text, ["hi", "hello", "hey", "namaskaram", "namaste", "vanakkam"])) {
    return { messages: [MENU], state: "main", data };
  }

  if (matches(text, ["thanks", "thank", "ok", "okay", "great", "nice"])) {
    return {
      messages: ["Happy to help! 🌿 If you'd like to plan a safari or tour, reply BOOK — or just say MENU."],
      state: "main",
      data,
    };
  }

  return {
    messages: [
      "I can help with jeep safaris, guided tours, local guides, bookings and payments.\n\n" + MENU,
    ],
    state: "main",
    data,
  };
}

export async function handleInbound(input: InboundMessage): Promise<void> {
  const text = (input.text || "").trim().slice(0, 2000);
  if (!text) return;

  if (input.externalId) {
    const duplicate = await prisma.message.findUnique({
      where: { externalId: input.externalId },
    });
    if (duplicate) return;
  }

  const conversation = await prisma.conversation.upsert({
    where: {
      channel_externalId: {
        channel: input.channel,
        externalId: input.senderId,
      },
    },
    update: {
      lastMessageAt: new Date(),
      lastMessagePreview: text.slice(0, 160),
      ...(input.senderName ? { displayName: input.senderName } : {}),
    },
    create: {
      channel: input.channel,
      externalId: input.senderId,
      displayName: input.senderName || null,
      lastMessageAt: new Date(),
      lastMessagePreview: text.slice(0, 160),
    },
  });

  try {
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        direction: "in",
        body: text,
        externalId: input.externalId,
        meta: JSON.stringify({ channel: input.channel }),
      },
    });
  } catch (error) {
    // Unique constraint on externalId — this is a provider retry.
    console.warn("[bot] duplicate inbound ignored", String(error).slice(0, 200));
    return;
  }

  if (conversation.botPaused) return;

  const session = await prisma.botSession.upsert({
    where: {
      channel_externalId: { channel: input.channel, externalId: input.senderId },
    },
    update: {},
    create: { channel: input.channel, externalId: input.senderId },
  });

  let result: BotResult;
  try {
    result = await route({
      channel: input.channel,
      senderId: input.senderId,
      senderName: input.senderName,
      text,
      state: session.state,
      data: parseData(session.data),
    });
  } catch (error) {
    console.error("[bot] route failed", error);
    result = {
      messages: [
        `Sorry, something went wrong at our end. Please message our team directly on WhatsApp ${site.phoneDisplay}.`,
      ],
      state: "main",
      data: {},
    };
  }

  let lastSent = "";
  for (const message of result.messages) {
    const sent = await sendChannelMessage(input.channel, input.senderId, message);
    if (sent.ok) {
      lastSent = message;
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          direction: "out",
          body: message,
          meta: JSON.stringify({ channel: input.channel, dev: sent.dev || false }),
        },
      });
    } else {
      console.error("[bot] failed to send reply", input.channel, input.senderId);
      break;
    }
  }

  await prisma.botSession.update({
    where: { id: session.id },
    data: {
      state: result.state || "main",
      data: JSON.stringify(result.data || {}),
    },
  });

  if (result.pause) {
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { botPaused: true },
    });
  }

  if (lastSent) {
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessagePreview: lastSent.slice(0, 160), lastMessageAt: new Date() },
    });
  }
}
