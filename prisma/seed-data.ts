// Packages from "Mankulam & Munnar Trip Itinerary Packages (English & Malayalam)".
// Only these four itineraries are offered; the Malayalam section of the PDF
// repeats the same trips in translation.
// Shared by the Prisma seeder (local SQLite) and the D1 seeder.
// `scripts/generate-seed-sql.ts` turns these arrays into prisma/seed.sql.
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

export const packages: SeedPackage[] = [
  {
    slug: "full-day-mankulam-anakulam-jeep-safari",
    title: "Full-Day Mankulam & Anakulam Jeep Safari",
    category: "jeep",
    summary:
      "A full-day 4×4 trail through Kottapara, Kainagiri and Viripara to the tea estates and the Anakulam elephant point — Kerala farm visit included free.",
    description:
      "The complete Mankulam and Anakulam circuit, from sunrise at Kottapara Viewpoint to elephant watching by the river at Anakulam. We travel in a private 4×4 with a local driver-guide, stopping at Kainagiri and Viripara waterfalls, Tiger Cave, a tea-estate photo point, the hanging bridge and the tribal village check dam.\n\nThe day starts at 06:30 AM and ends around 06:00 PM. Breakfast (08:30–09:30 AM), lunch (12:45–01:45 PM) and evening tea with snacks (04:30–05:00 PM) are built into the schedule at traveller-friendly restaurants along the route. The Kerala farm visit (normally ₹100 per person) is free with this package. Dinner and overnight stay can be arranged on request.",
    location: "Mankulam · Anakulam, Munnar",
    duration: "10–11 hours · 06:30 AM – 06:00 PM",
    pricePerJeep: 7500,
    maxGuests: 6,
    highlights: [
      "Sunrise at Kottapara Viewpoint",
      "Kainagiri and Viripara waterfalls",
      "Kerala farm visit — free entry (worth ₹100 per person)",
      "Tiger Cave and tea-estate photo point",
      "33 Waterfall, Perumbankuthu Waterfall and hanging bridge",
      "Tribal village and check dam",
      "Anakulam elephant point at dusk",
    ],
    includes: [
      "Private 4×4 jeep and experienced local driver-guide",
      "Pickup and drop at your stay",
      "Breakfast, lunch and evening tea with snacks as scheduled",
      "Kerala farm visit (regular ₹100 per person, free with this package)",
      "Bottled water",
      "Fuel, parking and driver allowance",
    ],
    excludes: [
      "Dinner and overnight stay (available on request)",
      "Optional boating and personal shopping",
      "Tips and personal expenses",
    ],
    image: "/images/waterfall.jpg",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "half-day-option-a-viewpoints-waterfalls-tea-garden",
    title: "Half-Day Option A – Viewpoints, Waterfalls & Tea Garden",
    category: "jeep",
    summary:
      "A relaxed half-day in Mankulam: Kottapara Viewpoint, Kainagiri Waterfall, Tiger Cave and a tea-garden photo stop, with a free Kerala farm visit.",
    description:
      "Choose the morning slot (06:30–10:30 AM) or the afternoon slot (02:00–06:00 PM). The route covers Kottapara Viewpoint for misty valley views, Kainagiri Waterfall, a short breakfast or refreshment break, a Kerala farm visit with free entry, Tiger Cave, and Viripara Waterfall with a tea-garden photoshoot.\n\nPickup and drop at your stay are included. Lunch can be arranged after the tour on request, along with dinner and accommodation if you are staying over.",
    location: "Mankulam · Kainagiri · Viripara",
    duration: "3.5–4 hours · morning or afternoon slot",
    pricePerJeep: 4000,
    maxGuests: 6,
    highlights: [
      "Kottapara Viewpoint and Kainagiri Waterfall",
      "Kerala farm visit — free entry (regular ₹100 per person)",
      "Tiger Cave rock formation",
      "Viripara Waterfall and tea-garden photoshoot",
      "Morning or afternoon departure",
    ],
    includes: [
      "Private 4×4 jeep and local driver-guide",
      "Pickup and drop at your stay",
      "Breakfast or refreshment break (morning slot)",
      "Kerala farm visit (regular ₹100 per person, free)",
      "Bottled water",
    ],
    excludes: [
      "Lunch (available after the tour on request)",
      "Dinner and overnight stay",
      "Tips and personal expenses",
    ],
    image: "/images/tea.jpg",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "half-day-option-b-offroad-waterfalls-anakulam",
    title: "Half-Day Option B – Off-Road, Waterfalls & Anakulam",
    category: "jeep",
    summary:
      "An afternoon 4×4 adventure to the 33 and Perumbankuthu waterfalls, a hanging bridge and off-road trail, ending at the Anakulam elephant point.",
    description:
      "The afternoon slot (02:00–06:00 PM) is the best time for elephant sightings at Anakulam. After a pre-trip lunch (01:00–02:00 PM), we visit the twin 33 and Perumbankuthu waterfalls, cross the hanging bridge and follow a forest off-road trail, then stop at a tribal village and check dam.\n\nEvening tea and snacks are served at 04:15–04:45 PM before the final elephant-watching stop at Anakulam around 04:45–06:00 PM. Return to your stay by about 06:30 PM; dinner and accommodation can be arranged on request.",
    location: "Mankulam · Perumbankuthu · Anakulam",
    duration: "3.5–4 hours · 02:00 PM – 06:00 PM",
    pricePerJeep: 4000,
    maxGuests: 6,
    highlights: [
      "33 Waterfall and Perumbankuthu Waterfall",
      "Hanging bridge and off-road jeep trail",
      "Tribal village and riverside check dam",
      "Evening tea and snacks",
      "Anakulam elephant watching at dusk",
    ],
    includes: [
      "Private 4×4 jeep and local driver-guide",
      "Pickup and drop at your stay",
      "Pre-trip lunch (01:00–02:00 PM)",
      "Evening tea and snacks (04:15–04:45 PM)",
      "Bottled water",
    ],
    excludes: [
      "Dinner and overnight stay",
      "Tips and personal expenses",
    ],
    image: "/images/offroad.jpg",
    featured: false,
    sortOrder: 3,
  },
  {
    slug: "munnar-top-station-sightseeing",
    title: "Full-Day Munnar – Top Station Sightseeing",
    category: "jeep",
    summary:
      "A full-day Munnar circuit: Rose Garden, Photo Point, Mattupetty Dam, Echo Point, Kundala Lake, Top Station and the Botanical Garden — Kerala farm visit included free.",
    description:
      "A relaxed full day from 09:00 AM to 05:30 PM covering the classic Munnar–Top Station route. We begin with breakfast in Munnar, then visit the Rose Garden, the Photo Point tea valleys, Mattupetty Dam, Echo Point and Kundala Dam before lunch.\n\nThe afternoon is centred on the Top Station viewpoint, with its wide views over the Tamil Nadu valleys, followed by tea and snacks and an evening stroll through the Munnar Botanical Garden. The Kerala farm visit (normally ₹100 per person) is free with this package. Optional boating at Mattupetty is available on request.",
    location: "Munnar · Top Station",
    duration: "8–9 hours · 09:00 AM – 05:30 PM",
    pricePerJeep: 7500,
    maxGuests: 6,
    highlights: [
      "Rose Garden and floriculture centre",
      "Kerala farm visit — free entry (worth ₹100 per person)",
      "Photo Point and tea gardens",
      "Mattupetty Dam and Echo Point",
      "Kundala Dam and lake",
      "Top Station viewpoint",
      "Munnar Botanical Garden",
    ],
    includes: [
      "Private jeep and local driver-guide",
      "Kerala farm visit (regular ₹100 per person, free with this package)",
      "Breakfast (08:00–09:00 AM) and lunch (01:00–02:00 PM)",
      "Evening tea and snacks (03:30–04:15 PM)",
      "Pickup and drop at your Munnar / Mankulam stay",
      "Bottled water",
    ],
    excludes: [
      "Optional boating at Mattupetty",
      "Dinner and overnight stay",
      "Tips and personal expenses",
    ],
    image: "/images/top-station.jpg",
    featured: true,
    sortOrder: 4,
  },
];

export const guides = [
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
