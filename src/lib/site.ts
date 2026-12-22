function safeUrl(raw: string, fallback: string): string {
  // Secret values copied from a dashboard sometimes keep their surrounding
  // quotes. Strip them and fall back to a valid origin so metadata and links
  // never crash the whole site with "Invalid URL string".
  const cleaned = raw.trim().replace(/^["']+|["']+$/g, "");
  try {
    return new URL(cleaned).origin;
  } catch {
    return fallback;
  }
}

export const site = {
  name: "Mankulam",
  fullName: "Mankulam Jeep Safari & Tours",
  tagline: "Jeep safaris, guided tours & local guides in Munnar",
  domain: "mankulam.online",
  url: safeUrl(
    process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "https://mankulam.online",
    "https://mankulam.online"
  ),
  adminUrl: safeUrl(
    process.env.ADMIN_URL || "https://admin.mankulam.online",
    "https://admin.mankulam.online"
  ),
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "+919497178403",
  phoneDisplay: "+91 94971 78403",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919497178403",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "hello@mankulam.online",
  address:
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS ||
    "Mankulam, Munnar, Idukki, Kerala 685565",
  instagram: "https://instagram.com/jeepsafarimankulam",
  advancePercent: Number(process.env.NEXT_PUBLIC_ADVANCE_PERCENT || "20"),
  founded: 2016,
} as const;

export const waLink = (
  message = "Hi Mankulam! I'd like to know more about your jeep safaris and tour packages."
) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

export const categoryMeta: Record<
  string,
  { label: string; short: string; description: string }
> = {
  jeep: {
    label: "Jeep Safari",
    short: "Jeep safari",
    description: "Off-road rides to sunrise points, waterfalls and tea country.",
  },
  tour: {
    label: "Guided Tour",
    short: "Guided tour",
    description: "Curated day trips and multi-day packages with a local guide.",
  },
  trek: {
    label: "Trek",
    short: "Trek",
    description: "Guided hikes through tea slopes, grasslands and cloud forests.",
  },
  guide: {
    label: "Local Guide",
    short: "Guide",
    description: "Friendly, certified local guides who know every trail.",
  },
};

export const navLinks = [
  { href: "/experiences", label: "Experiences" },
  { href: "/gallery", label: "Gallery" },
  { href: "/routes", label: "Route Maps" },
  { href: "/jeep-safari", label: "Jeep Safari" },
  { href: "/feedback", label: "Reviews" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export const trustPoints = [
  "Locally owned, Munnar born",
  "4×4 jeeps & licensed drivers",
  "English & Malayalam guides",
  "Free cancellation up to 48 hrs",
];
