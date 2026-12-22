import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { site } from "@/lib/site";

const fraunces = localFont({
  src: "../fonts/Fraunces.woff2",
  variable: "--font-fraunces",
  display: "swap",
  weight: "300 700",
  fallback: ["Georgia", "serif"],
});

const jakarta = localFont({
  src: "../fonts/PlusJakartaSans.woff2",
  variable: "--font-jakarta",
  display: "swap",
  weight: "300 800",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.fullName} · Munnar`,
    template: `%s · ${site.name}`,
  },
  description:
    "Private jeep safaris, guided tea-country tours and local guides in Mankulam and Munnar. Kolukkumalai sunrise, waterfalls, treks and custom Kerala itineraries. Book online or on WhatsApp.",
  keywords: [
    "Munnar jeep safari",
    "Kolukkumalai sunrise",
    "Mankulam jeep safari",
    "Munnar tour packages",
    "Munnar local guide",
    "Meesapulimala trek",
    "Munnar honeymoon package",
    "Kerala jeep safari",
    "Munnar travel agency",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.fullName,
    locale: "en_IN",
    title: `${site.fullName} · Munnar`,
    description:
      "Private jeep safaris, guided tea-country tours and local guides in Mankulam and Munnar. Sunrise above the clouds, waterfalls, treks and slow days in the Western Ghats.",
    images: [
      {
        url: "/images/kolukkumalai.jpg",
        width: 2000,
        height: 1333,
        alt: "Sunrise above the clouds at Kolukkumalai, near Munnar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.fullName,
    description: "Jeep safaris, guided tours and local guides in Munnar.",
    images: ["/images/kolukkumalai.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#10291f",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
