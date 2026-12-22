import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { publicBase } from "@/lib/request-site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await publicBase();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/experiences`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/jeep-safari`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/routes`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/feedback`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/book`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${base}/pay`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/policies`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/credits`, changeFrequency: "yearly", priority: 0.2 },
  ];

  try {
    const packages = await prisma.package.findMany({
      where: { active: true },
      select: { slug: true, updatedAt: true },
      orderBy: { sortOrder: "asc" },
    });

    return [
      ...staticRoutes,
      ...packages.map((pkg) => ({
        url: `${base}/experiences/${pkg.slug}`,
        lastModified: pkg.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
      ...packages.map((pkg) => ({
        url: `${base}/routes/${pkg.slug}`,
        lastModified: pkg.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
