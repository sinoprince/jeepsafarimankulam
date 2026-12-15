import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SeedPackage = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  location: string;
  duration: string;
  pricePerPerson?: number;
  pricePerJeep?: number;
  maxGuests: number;
  highlights: string[];
  includes: string[];
  excludes: string[];
  image: string;
  featured: boolean;
  sortOrder: number;
};

const packages: SeedPackage[] = [
  {
    slug: "kolukkumalai-sunrise-jeep-safari",
    title: "Kolukkumalai Sunrise Jeep Safari",
    category: "jeep",
    summary:
      "Ride above the clouds to the world's highest tea estate and watch the sun rise over the Western Ghats.",
    description:
      "Kolukkumalai sits at 7,900 ft, home to the world's highest tea plantation — and the only way up is a 4×4 track through tea slopes and shola forest. We leave before first light, climb in an open jeep, and reach the ridge just as the sun spills over a sea of clouds.\n\nYour driver-guide knows the estate families here, the best photo ledges and the little tea shack that serves cardamom chai at the top. This is the Munnar morning people talk about for years.",
    location: "Mankulam · Kolukkumalai, Munnar",
    duration: "4–5 hours",
    pricePerJeep: 2800,
    maxGuests: 6,
    highlights: [
      "Sunrise above a sea of clouds",
      "World's highest tea plantation",
      "Open 4×4 climb through tea country",
      "Cardamom chai at a hilltop shack",
      "Photo stops on request",
      "Hotel pickup in Munnar or Mankulam",
    ],
    includes: [
      "Private 4×4 jeep and experienced local driver",
      "Pickup and drop at your Munnar / Mankulam stay",
      "Sunrise viewpoint entry",
      "Bottled water",
      "Fuel, parking and driver allowance",
    ],
    excludes: ["Breakfast", "Tea factory tour (₹150 optional)", "Tips and personal shopping"],
    image: "/images/kolukkumalai.jpg",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "munnar-offroad-waterfall-safari",
    title: "Munnar Off-Road & Waterfall Safari",
    category: "jeep",
    summary:
      "Half a day on red-earth estate tracks, through cardamom hills and forest, to a hidden waterfall near Chinnakanal.",
    description:
      "Trade the highway for red-earth tracks. This half-day jeep trail winds through cardamom hills, pine forest and shallow stream crossings to a waterfall most visitors never find. We stop at ridge viewpoints, walk the last stretch and cool off where the water is safe.\n\nIt is an easy-going adventure — ideal for families and anyone who wants the fun of a real 4×4 without a full-day commitment.",
    location: "Mankulam · Chinnakanal · Munnar",
    duration: "5 hours",
    pricePerJeep: 3500,
    maxGuests: 6,
    highlights: [
      "Off-road estate tracks",
      "Hidden Chinnakanal waterfall",
      "Stream crossing and short forest walk",
      "Ridge viewpoints over tea country",
      "Family friendly, no trekking experience needed",
    ],
    includes: [
      "Private 4×4 jeep and driver-guide",
      "Hotel pickup and drop",
      "Waterfall entry",
      "Bottled water",
    ],
    excludes: ["Lunch", "Swimwear and towels", "Personal expenses"],
    image: "/images/offroad.jpg",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "top-station-tea-country-jeep-trail",
    title: "Top Station & Tea Country Jeep Trail",
    category: "jeep",
    summary:
      "A cliff-edge drive to Top Station with tea factory stops, village lanes and the best views in Munnar.",
    description:
      "Top Station is where the Western Ghats fall away towards Tamil Nadu — a cliff edge of tea slopes, cloud and wind. Our jeep trail follows old estate roads, stopping at a working tea factory, a quiet village and the famous viewpoint.\n\nWe keep the pace relaxed, with time to walk among the tea bushes and take photographs. On clear days you can see the plains stretching all the way to the Vaigai basin.",
    location: "Munnar · Top Station",
    duration: "4 hours",
    pricePerJeep: 3200,
    maxGuests: 6,
    highlights: [
      "Top Station viewpoint",
      "Working tea factory visit",
      "Old estate roads and village lanes",
      "Tea garden walks",
      "Sunset option on request",
    ],
    includes: [
      "Private jeep and local driver-guide",
      "Hotel pickup and drop",
      "Bottled water",
    ],
    excludes: ["Tea factory entry fee", "Lunch", "Tips"],
    image: "/images/top-station.jpg",
    featured: false,
    sortOrder: 3,
  },
  {
    slug: "chinnar-wildlife-jeep-safari",
    title: "Chinnar Wildlife Jeep Safari",
    category: "jeep",
    summary:
      "A full-day safari into Chinnar's dry forest and Marayoor's sandalwood country, with a forest guide.",
    description:
      "Chinnar Wildlife Sanctuary is a different Munnar: dry thorn forest, rocky riverbeds and a good chance of spotting grizzled giant squirrels, spotted deer and peacocks. This full-day jeep safari runs from Mankulam through Marayoor's sandalwood country and into the sanctuary with a local forest guide.\n\nWe plan around the light and the wildlife, with unhurried stops at watch towers, rock art sites and the Chinnar river. Permits and sanctuary fees are arranged for you.",
    location: "Mankulam · Marayoor · Chinnar",
    duration: "Full day (8 hours)",
    pricePerJeep: 5500,
    maxGuests: 6,
    highlights: [
      "Chinnar Wildlife Sanctuary",
      "Marayoor sandalwood country",
      "Local forest guide",
      "Wildlife watch towers and river stops",
      "Pickup from Munnar or Mankulam",
    ],
    includes: [
      "Private 4×4 jeep and driver",
      "Local forest guide",
      "Sanctuary permits and entry",
      "Bottled water",
    ],
    excludes: ["Breakfast and lunch", "Camera fees", "Personal expenses"],
    image: "/images/hills.jpg",
    featured: false,
    sortOrder: 4,
  },
  {
    slug: "meesapulimala-guided-trek",
    title: "Meesapulimala Guided Trek",
    category: "trek",
    summary:
      "Trek 8,661 ft to the second-highest peak in South India with a licensed local guide and forest permits.",
    description:
      "Meesapulimala is a day of grasslands, cloud and silence. We start early from Munnar, drive to the trailhead and climb around 8 km through shola forest and open grassland to the 8,661 ft summit.\n\nThe trek is moderate and completely doable for reasonably fit travellers. Our licensed guide carries the permits, first-aid kit and an unhurried pace. Breakfast and a packed lunch are included, with plenty of stops for photographs.",
    location: "Munnar · Meesapulimala",
    duration: "7–8 hours · 8 km trek",
    pricePerPerson: 2200,
    maxGuests: 12,
    highlights: [
      "Summit at 8,661 ft",
      "Licensed trek guide and forest permits",
      "Shola forest and grassland trails",
      "Breakfast and packed lunch",
      "Small groups of 12 or fewer",
    ],
    includes: [
      "Licensed trek guide",
      "Forest permits",
      "Munnar pickup and trailhead transfer",
      "Breakfast and packed lunch",
      "First aid support",
    ],
    excludes: ["Personal trekking gear", "Tips", "Any rescue or medical costs"],
    image: "/images/top-station.jpg",
    featured: true,
    sortOrder: 5,
  },
  {
    slug: "munnar-tea-trail-guided-walk",
    title: "Munnar Tea Trail Guided Walk",
    category: "tour",
    summary:
      "A slow, guided walk through working tea estates — pluck, process, taste and understand Munnar's tea.",
    description:
      "Munnar exists because of tea. On this gentle three-hour walk, a local guide takes you into a working estate to see how tea is plucked, how the factory turns leaf into your morning cup, and why the hills look like green corduroy.\n\nWe finish with a tasting of estate teas and a stop at a village tea shop. Easy walking, suitable for all ages.",
    location: "Munnar tea estates",
    duration: "3 hours",
    pricePerPerson: 950,
    maxGuests: 15,
    highlights: [
      "Working tea estate walk",
      "Tea plucking demonstration",
      "Tea factory tour",
      "Guided tasting",
      "Easy, family-friendly route",
    ],
    includes: ["Local guide", "Estate and factory entry", "Tea tasting", "Bottled water"],
    excludes: ["Hotel pickup (available on request)", "Tea purchases", "Lunch"],
    image: "/images/tea.jpg",
    featured: false,
    sortOrder: 6,
  },
  {
    slug: "mankulam-village-heritage-walk",
    title: "Mankulam Village & Heritage Walk",
    category: "tour",
    summary:
      "Meet the village behind the postcards — spice gardens, temples, tea shops and the people of Mankulam.",
    description:
      "Step away from the viewpoints and into village life. This half-day walk wanders through Mankulam's spice gardens, past a small temple and along lanes where tea workers have lived for generations.\n\nYour guide grew up here and will introduce you to farmers, tea shop owners and craftspeople. We keep groups small and ask before taking photographs. An optional home-cooked lunch can be arranged with a local family.",
    location: "Mankulam village, Munnar",
    duration: "Half day (3–4 hours)",
    pricePerPerson: 1250,
    maxGuests: 10,
    highlights: [
      "Guided village walk",
      "Spice and cardamom gardens",
      "Local temple and tea shops",
      "Stories from Munnar's tea history",
      "Optional home-cooked lunch",
    ],
    includes: ["Local guide", "Tea and snacks", "Village visits"],
    excludes: ["Home lunch (₹350 extra)", "Hotel pickup", "Shopping"],
    image: "/images/sunrise.jpg",
    featured: false,
    sortOrder: 7,
  },
  {
    slug: "munnar-honeymoon-3d2n",
    title: "Munnar Honeymoon Escape · 3 Days",
    category: "tour",
    summary:
      "A private 3-day escape for two: sunrise jeep safari, tea estate picnic, candlelight dinner and a boutique stay.",
    description:
      "Three unhurried days designed for two. We pick you up from Kochi or Munnar, settle you into a boutique tea-country stay, and shape the days around quiet views rather than queues.\n\nHighlights include a private sunrise jeep safari, a picnic in the tea estates, sunset at Top Station and a candlelight dinner. Your guide handles the roads, timings and little surprises so you can simply be together.",
    location: "Munnar · Mankulam",
    duration: "3 days / 2 nights",
    pricePerPerson: 7500,
    maxGuests: 2,
    highlights: [
      "2 nights boutique tea-country stay",
      "Private sunrise jeep safari",
      "Tea estate picnic for two",
      "Sunset at Top Station",
      "Candlelight dinner",
      "Private car and guide throughout",
    ],
    includes: [
      "2 nights stay with breakfast",
      "Both dinners",
      "Private jeep safari and sightseeing car",
      "Local guide",
      "Flower decoration on arrival",
    ],
    excludes: ["Travel to Munnar", "Lunches", "Entry fees not listed", "Personal expenses"],
    image: "/images/tea-garden.jpg",
    featured: true,
    sortOrder: 8,
  },
  {
    slug: "munnar-family-escape-4d3n",
    title: "Munnar Family Escape · 4 Days",
    category: "tour",
    summary:
      "Four easy days for the whole family — jeep safari, tea trails, Chinnar and plenty of time to breathe.",
    description:
      "A family trip should not feel like a schedule. This four-day package mixes the Munnar highlights with slow mornings and short drives, sized for children and grandparents alike.\n\nExpect a gentle jeep safari, a tea trail walk, a day in Chinnar and a picnic by the river. We choose family-friendly stays, keep the vehicle stocked with water and snacks, and build in rest time every afternoon.",
    location: "Munnar · Mankulam · Chinnar",
    duration: "4 days / 3 nights",
    pricePerPerson: 9800,
    maxGuests: 8,
    highlights: [
      "3 nights family-friendly stay",
      "Private jeep safari",
      "Tea trail and factory visit",
      "Chinnar wildlife day",
      "Riverside picnic",
      "Flexible, child-friendly pacing",
    ],
    includes: [
      "3 nights stay with breakfast",
      "Private vehicle and driver",
      "Local guide",
      "Jeep safari and sanctuary permits",
      "Bottled water and snacks",
    ],
    excludes: ["Lunch and dinner", "Entry fees not listed", "Travel to Munnar", "Activities not listed"],
    image: "/images/tea.jpg",
    featured: false,
    sortOrder: 9,
  },
];

const guides = [
  {
    name: "Arjun Kumar",
    languages: "English, Malayalam, Tamil",
    experience: 9,
    ratePerDay: 1800,
    bio: "Born in Mankulam, Arjun knows every tea track and bird call around Kolukkumalai. He is our go-to guide for sunrise safaris and slow photography walks.",
    photo: "",
  },
  {
    name: "Fathima Rahman",
    languages: "English, Malayalam, Hindi",
    experience: 6,
    ratePerDay: 1600,
    bio: "A storyteller and village-walk specialist, Fathima introduces guests to the families, kitchens and small temples behind Munnar's tourist trail.",
    photo: "",
  },
  {
    name: "Suresh Muthu",
    languages: "English, Malayalam, Tamil",
    experience: 12,
    ratePerDay: 2000,
    bio: "Licensed trek leader for Meesapulimala and the high ranges. Suresh carries the permits, the first-aid kit and an endless supply of trail snacks.",
    photo: "",
  },
  {
    name: "Latha Devi",
    languages: "English, Malayalam",
    experience: 5,
    ratePerDay: 1500,
    bio: "Tea estate guide and photographer. Latha can explain the difference between an orthodox and a CTC leaf, then find you the perfect frame.",
    photo: "",
  },
];

async function main() {
  console.log("Seeding experiences…");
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
