import { PrismaClient } from "@prisma/client";
import { packages, guides } from "./seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding experiences…");
  // Only the four itineraries in the PDF are offered.
  await prisma.package.deleteMany({
    where: { slug: { notIn: packages.map((pkg) => pkg.slug) } },
  });
  for (const pkg of packages) {
    const data = {
      ...pkg,
      pricePerPerson: pkg.pricePerPerson ?? null,
      pricePerJeep: pkg.pricePerJeep ?? null,
      highlights: JSON.stringify(pkg.highlights),
      includes: JSON.stringify(pkg.includes),
      excludes: JSON.stringify(pkg.excludes),
      active: true,
    };
    await prisma.package.upsert({
      where: { slug: pkg.slug },
      update: data,
      create: data,
    });
  }

  console.log("Seeding guides…");
  for (const guide of guides) {
    const existing = await prisma.guide.findFirst({ where: { name: guide.name } });
    if (existing) {
      await prisma.guide.update({ where: { id: existing.id }, data: guide });
    } else {
      await prisma.guide.create({ data: guide });
    }
  }

  const count = await prisma.package.count();
  console.log(`Done. ${count} experiences ready.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
