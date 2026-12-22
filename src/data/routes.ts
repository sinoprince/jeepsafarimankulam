// Stop-by-stop itineraries for the four Mankulam & Munnar packages,
// from "Mankulam & Munnar Trip Itinerary Packages (English & Malayalam)".
// Coordinates come from the PDF's Google Maps route data; photos are local assets.
export type StopType = "pickup" | "sightseeing" | "meal" | "dropoff";

export type RouteStop = {
  order: number;
  name: string;
  time: string;
  type: StopType;
  note: string;
  lat?: number;
  lng?: number;
  image: string;
};

export type SafariRoute = {
  slug: string;
  title: string;
  duration: string;
  summary: string;
  freeFarmVisit: boolean;
  stops: RouteStop[];
};

export const safariRoutes: SafariRoute[] = [
  {
    slug: "full-day-mankulam-anakulam-jeep-safari",
    title: "Full-Day Mankulam & Anakulam Jeep Safari",
    duration: "10–11 hours · 06:30 AM – 06:00 PM",
    summary:
      "The complete Mankulam and Anakulam circuit — sunrise viewpoints, waterfalls, tea estates and evening elephant watching.",
    freeFarmVisit: true,
    stops: [
      { order: 1, name: "Mankulam Pickup", time: "06:30 AM", type: "pickup", note: "Morning tea/coffee and pickup from your stay in Mankulam.", lat: 10.117255, lng: 76.9268541, image: "/images/mankulam-kallar.jpg" },
      { order: 2, name: "Kottapara Viewpoint", time: "06:30 AM – 07:30 AM", type: "sightseeing", note: "Sunrise over misty mountain valleys.", lat: 10.0273438, lng: 76.9695731, image: "/images/sunrise.jpg" },
      { order: 3, name: "Kainagiri Waterfall", time: "07:30 AM – 08:30 AM", type: "sightseeing", note: "Scenic morning waterfall stop with fresh mountain air.", lat: 10.0791624, lng: 76.9529877, image: "/images/waterfall-mankulam.jpg" },
      { order: 4, name: "Breakfast Break", time: "08:30 AM – 09:30 AM", type: "meal", note: "Local Kerala breakfast at a restaurant along the route.", image: "/images/tea.jpg" },
      { order: 5, name: "Kerala Farm Visit", time: "09:30 AM – 10:30 AM", type: "sightseeing", note: "Free entry — regular ₹100 per person included at no extra cost.", image: "/images/tea-garden.jpg" },
      { order: 6, name: "Tiger Cave", time: "10:30 AM – 11:15 AM", type: "sightseeing", note: "Natural rock formation and viewpoint.", lat: 10.0890887, lng: 76.9479924, image: "/images/kerala-peak-rock.jpg" },
      { order: 7, name: "Viripara Waterfall", time: "11:15 AM – 12:00 PM", type: "sightseeing", note: "Cascade surrounded by lush greenery.", lat: 10.0783913, lng: 76.9617315, image: "/images/waterfall.jpg" },
      { order: 8, name: "Tea Estate Photoshoot Point", time: "12:00 PM – 12:45 PM", type: "sightseeing", note: "Panoramic tea plantation photo session.", image: "/images/munnar-tea-trees.jpg" },
      { order: 9, name: "Lunch Break", time: "12:45 PM – 01:45 PM", type: "meal", note: "Traditional Kerala meals or multi-cuisine options.", image: "/images/tea.jpg" },
      { order: 10, name: "33 Waterfall", time: "01:45 PM – 02:30 PM", type: "sightseeing", note: "Hidden forest cascade.", lat: 10.1276986, lng: 76.9463854, image: "/images/mankulam-waterfalls.jpg" },
      { order: 11, name: "Perumbankuthu Waterfall", time: "02:30 PM – 03:15 PM", type: "sightseeing", note: "Majestic multi-tier waterfall.", lat: 10.1386882, lng: 76.9141011, image: "/images/perumbankuthu-waterfall.jpg" },
      { order: 12, name: "Hanging Bridge & Off-Road Trail", time: "03:15 PM – 04:00 PM", type: "sightseeing", note: "Thrilling off-road jeep ride and suspension bridge walk.", image: "/images/hanging-bridge-mankulam.jpg" },
      { order: 13, name: "Tribal Village & Check Dam", time: "04:00 PM – 04:45 PM", type: "sightseeing", note: "Cultural glimpse and serene riverside stop.", image: "/images/mankulam-river.jpg" },
      { order: 14, name: "Evening Tea & Snacks", time: "04:30 PM – 05:00 PM", type: "meal", note: "Tea and snacks break.", image: "/images/tea-and-moon.jpg" },
      { order: 15, name: "Anakulam Elephant Point", time: "05:00 PM – 06:00 PM", type: "sightseeing", note: "Famous wild elephant congregation spot by the riverbank.", lat: 10.1592074, lng: 76.9138873, image: "/images/mankulam-river.jpg" },
      { order: 16, name: "Drop at Stay & Dinner", time: "06:30 PM onwards", type: "dropoff", note: "Return to your stay. Dinner and overnight stay arranged on request.", image: "/images/hero.jpg" },
    ],
  },
  {
    slug: "half-day-option-a-viewpoints-waterfalls-tea-garden",
    title: "Half-Day Option A – Viewpoints, Waterfalls & Tea Garden",
    duration: "3.5–4 hours · Morning or afternoon slot",
    summary:
      "A relaxed Mankulam half-day covering Kottapara sunrise views, waterfalls, Tiger Cave and a tea-garden photo stop.",
    freeFarmVisit: true,
    stops: [
      { order: 1, name: "Mankulam Pickup", time: "06:30 AM / 02:00 PM", type: "pickup", note: "Pickup from your stay for the morning or afternoon slot.", lat: 10.117255, lng: 76.9268541, image: "/images/mankulam-kallar.jpg" },
      { order: 2, name: "Kottapara Viewpoint", time: "06:30 AM – 07:15 AM", type: "sightseeing", note: "Misty hills and panoramic sunrise views.", lat: 10.0273438, lng: 76.9695731, image: "/images/sunrise.jpg" },
      { order: 3, name: "Kainagiri Waterfall", time: "07:15 AM – 08:00 AM", type: "sightseeing", note: "Refreshing waterfall visit.", lat: 10.0791624, lng: 76.9529877, image: "/images/waterfall-mankulam.jpg" },
      { order: 4, name: "Breakfast / Refreshment Break", time: "08:00 AM – 08:45 AM", type: "meal", note: "Breakfast on the morning slot, refreshments on the afternoon slot.", image: "/images/tea.jpg" },
      { order: 5, name: "Kerala Farm Visit", time: "08:45 AM – 09:30 AM", type: "sightseeing", note: "Free entry — regular ₹100 per person included at no extra cost.", image: "/images/tea-garden.jpg" },
      { order: 6, name: "Tiger Cave", time: "09:30 AM – 10:00 AM", type: "sightseeing", note: "Quick scenic rock cave stop.", lat: 10.0890887, lng: 76.9479924, image: "/images/kerala-peak-rock.jpg" },
      { order: 7, name: "Viripara Waterfall & Tea Garden Photoshoot", time: "10:00 AM – 10:30 AM", type: "sightseeing", note: "Waterfall views and plantation photos.", lat: 10.0783913, lng: 76.9617315, image: "/images/tea-garden.jpg" },
      { order: 8, name: "Drop at Stay", time: "10:30 AM / 06:00 PM", type: "dropoff", note: "Drop at your stay. Lunch and stay options available on request.", image: "/images/hero.jpg" },
    ],
  },
  {
    slug: "half-day-option-b-offroad-waterfalls-anakulam",
    title: "Half-Day Option B – Off-Road, Waterfalls & Anakulam",
    duration: "3.5–4 hours · 02:00 PM – 06:00 PM",
    summary:
      "An afternoon off-road run through twin waterfalls, a hanging bridge and tribal village, ending at the Anakulam elephant point.",
    freeFarmVisit: false,
    stops: [
      { order: 1, name: "Pre-Trip Lunch & Pickup", time: "01:00 PM – 02:00 PM", type: "meal", note: "Lunch before departure, then pickup from your stay.", lat: 10.117255, lng: 76.9268541, image: "/images/mankulam-kallar.jpg" },
      { order: 2, name: "33 Waterfall", time: "02:00 PM – 02:25 PM", type: "sightseeing", note: "Twin scenic waterfall stop.", lat: 10.1276986, lng: 76.9463854, image: "/images/mankulam-waterfalls.jpg" },
      { order: 3, name: "Perumbankuthu Waterfall", time: "02:25 PM – 02:45 PM", type: "sightseeing", note: "Majestic multi-tier cascade.", lat: 10.1386882, lng: 76.9141011, image: "/images/perumbankuthu-waterfall.jpg" },
      { order: 4, name: "Hanging Bridge & Off-Road Jeep Safari", time: "02:45 PM – 03:30 PM", type: "sightseeing", note: "Adventure trail through forest tracks and a suspension bridge.", image: "/images/hanging-bridge-mankulam.jpg" },
      { order: 5, name: "Tribal Village & Check Dam", time: "03:30 PM – 04:15 PM", type: "sightseeing", note: "Village sightseeing and a calm water check dam.", image: "/images/mankulam-river.jpg" },
      { order: 6, name: "Evening Tea & Snacks", time: "04:15 PM – 04:45 PM", type: "meal", note: "Tea and snacks before the final stop.", image: "/images/tea.jpg" },
      { order: 7, name: "Anakulam Elephant Point", time: "04:45 PM – 06:00 PM", type: "sightseeing", note: "Evening elephant watching — best time for sightings.", lat: 10.1592074, lng: 76.9138873, image: "/images/mankulam-river.jpg" },
      { order: 8, name: "Return to Stay & Dinner", time: "06:30 PM", type: "dropoff", note: "Drop at your stay. Dinner arranged if needed.", image: "/images/hero.jpg" },
    ],
  },
  {
    slug: "munnar-top-station-sightseeing",
    title: "Full-Day Munnar – Top Station Sightseeing",
    duration: "8–9 hours · 09:00 AM – 05:30 PM",
    summary:
      "The classic Munnar–Top Station circuit: rose gardens, tea valleys, dams, the highest viewpoint and a botanical garden.",
    freeFarmVisit: true,
    stops: [
      { order: 1, name: "Breakfast & Munnar Pickup", time: "08:00 AM – 09:00 AM", type: "meal", note: "Breakfast at your stay or in Munnar town.", lat: 10.0889333, lng: 77.0595248, image: "/images/tea.jpg" },
      { order: 2, name: "Rose Garden / Floriculture Centre", time: "09:00 AM – 09:45 AM", type: "sightseeing", note: "Exotic flowers and a garden walk. Kerala farm visit entry included free (worth ₹100/person).", lat: 10.0860013, lng: 77.0755241, image: "/images/tea-garden.jpg" },
      { order: 3, name: "Photo Point & Tea Gardens", time: "09:45 AM – 10:30 AM", type: "sightseeing", note: "Classic Munnar tea valley photo stop.", lat: 10.0745845, lng: 77.1415057, image: "/images/munnar-tea-trees.jpg" },
      { order: 4, name: "Mattupetty Dam & Boating Point", time: "10:30 AM – 11:30 AM", type: "sightseeing", note: "Reservoir views with optional speed/pedal boating.", lat: 10.1070369, lng: 77.1231118, image: "/images/mattupetty-lake.jpg" },
      { order: 5, name: "Echo Point", time: "11:30 AM – 12:15 PM", type: "sightseeing", note: "Scenic lakeside spot with a natural echo.", lat: 10.1207928, lng: 77.1518198, image: "/images/mattupetty-sunset.jpg" },
      { order: 6, name: "Kundala Dam & Lake", time: "12:15 PM – 01:00 PM", type: "sightseeing", note: "Calm lake surrounded by rolling hills.", lat: 10.1435508, lng: 77.1986287, image: "/images/kundala-lake.jpg" },
      { order: 7, name: "Lunch Break", time: "01:00 PM – 02:00 PM", type: "meal", note: "En route or in the Top Station area.", image: "/images/tea.jpg" },
      { order: 8, name: "Top Station Viewpoint", time: "02:00 PM – 03:30 PM", type: "sightseeing", note: "Highest viewpoint on the Munnar–Kodaikanal road, overlooking Tamil Nadu valleys.", lat: 10.1162375, lng: 77.1504626, image: "/images/top-station.jpg" },
      { order: 9, name: "Evening Tea & Snacks", time: "03:30 PM – 04:15 PM", type: "meal", note: "Tea and snacks break.", image: "/images/tea-and-moon.jpg" },
      { order: 10, name: "Munnar Botanical Garden", time: "04:15 PM – 05:15 PM", type: "sightseeing", note: "Rare plants, landscaped lawns and an evening stroll.", image: "/images/tea-garden.jpg" },
      { order: 11, name: "Return to Stay & Dinner", time: "05:30 PM", type: "dropoff", note: "Return to your Munnar / Mankulam stay. Dinner and overnight stay on request.", image: "/images/hills.jpg" },
    ],
  },
];

export function getRoute(slug: string): SafariRoute | undefined {
  return safariRoutes.find((route) => route.slug === slug);
}
