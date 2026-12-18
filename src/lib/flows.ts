import { prisma } from "@/lib/db";

export type BotFlow = {
  greeting: string;
  bookingIntro: string;
  datePrompt: string;
  paxPrompt: string;
  namePrompt: string;
  phonePrompt: string;
  humanReply: string;
  fallback: string;
};

export const defaultFlow: BotFlow = {
  greeting: `Namaskaram! Welcome to Mankulam Jeep Safari & Tours, Munnar. 🌿

What would you like to do?

1. Jeep safaris & prices
2. Book a trip
3. Local guides & treks
4. Pay / booking status
5. Talk to a human
6. Contact & location

Reply with a number, or just tell us what you have in mind.`,
  bookingIntro: "Let's plan your trip. 🌄\n\nWhich experience would you like?",
  datePrompt: "Lovely. What date would you like to travel? (DD-MM-YYYY)",
  paxPrompt: "How many people in total (including children)?",
  namePrompt: "Perfect. What name should we put on the booking?",
  phonePrompt: "Thank you. What's the best mobile number to reach you on? (10-digit Indian number)",
  humanReply: "Of course — I've let our team know. 🙏 Someone will reply here shortly.",
  fallback: "I can help with jeep safaris, guided tours, local guides, bookings and payments.",
};

const KEY = "bot_flow";

export async function getBotFlow(): Promise<BotFlow> {
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  if (!row?.value) return defaultFlow;
  try {
    return { ...defaultFlow, ...(JSON.parse(row.value) as Partial<BotFlow>) };
  } catch {
    return defaultFlow;
  }
}

export async function saveBotFlow(flow: BotFlow): Promise<void> {
  await prisma.setting.upsert({
    where: { key: KEY },
    update: { value: JSON.stringify(flow) },
    create: { key: KEY, value: JSON.stringify(flow) },
  });
}
