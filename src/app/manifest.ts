import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.fullName,
    short_name: "Mankulam",
    description:
      "Private jeep safaris, guided tea-country tours and local guides in Mankulam and Munnar, Kerala.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f1e6",
    theme_color: "#10291f",
    lang: "en-IN",
    categories: ["travel", "tourism"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
