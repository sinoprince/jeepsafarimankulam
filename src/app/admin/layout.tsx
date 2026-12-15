import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Owner's desk",
    template: "%s · Mankulam CRM",
  },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
