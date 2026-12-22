"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";

export type MapPoint = {
  order: number;
  name: string;
  time: string;
  lat: number;
  lng: number;
};

export function SatelliteMap({ points }: { points: MapPoint[] }) {
  const container = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(points);

  useEffect(() => {
    let map: LeafletMap | undefined;
    let cancelled = false;

    import("leaflet").then(({ default: L }) => {
      if (cancelled || !container.current) return;
      map = L.map(container.current, {
        scrollWheelZoom: false,
        attributionControl: true,
      });

      // Esri World Imagery — satellite tiles, no API key required.
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
          maxZoom: 18,
        }
      ).addTo(map);

      const coords = points.map((p) => [p.lat, p.lng] as [number, number]);
      if (coords.length > 1) {
        L.polyline(coords, { color: "#d5a34a", weight: 3, dashArray: "6 6" }).addTo(map);
      }

      for (const point of points) {
        L.marker([point.lat, point.lng], {
          icon: L.divIcon({
            className: "route-pin",
            html: `<span>${point.order}</span>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          }),
        })
          .addTo(map)
          .bindPopup(`<strong>${point.order}. ${point.name}</strong><br/>${point.time}`);
      }

      if (coords.length) {
        map.fitBounds(coords, { padding: [36, 36], maxZoom: 14 });
      }
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [key]);

  return (
    <div
      ref={container}
      className="h-[340px] w-full overflow-hidden rounded-2xl border border-forest/15 bg-cream-deep sm:h-[440px]"
      aria-label="Satellite route map"
    />
  );
}
