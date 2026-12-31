import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng, StreetImage } from "./mapillary";
import { inside, type Ring } from "./boundary";
import type { Building } from "./buildings";

interface Props { center: LatLng; images: StreetImage[]; buildings: Building[]; current?: LatLng; onSelect: (i: StreetImage) => void; boundary: Ring | null }
export default function CampusMap({ center, images, buildings, current, onSelect, boundary }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);
  const here = useRef<L.CircleMarker>(null);
  useEffect(() => {
    const m = L.map(el.current!, { preferCanvas: false }).setView([center.lat, center.lng], 17);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(m);
    L.control.scale().addTo(m);
    map.current = m;
    return () => { m.remove(); here.current = null; };
  }, [center]);
  useEffect(() => {
    const group = L.layerGroup().addTo(map.current!);
    images.forEach(i => L.circleMarker([i.lat, i.lng], { radius: 6, color: i.isPano ? "#a93d27" : "#1f6f54", className: "img-dot",
      ...(boundary && !inside(i, boundary) ? { fillOpacity: 0.1, dashArray: "2 3" } : { fillOpacity: 0.8 }) })
      .on("click", () => onSelect(i)).addTo(group));
    if (boundary) L.polygon(boundary, { color: "#13251f", fill: false, interactive: false }).addTo(group);
    buildings.forEach(b => L.circleMarker([b.lat, b.lng], { radius: 5, color: "#13251f" })
      .bindTooltip(document.createTextNode(b.name) as unknown as HTMLElement).addTo(group));
    if (images.length) map.current!.fitBounds(L.latLngBounds(images.map(i => [i.lat, i.lng])), { maxZoom: 18, padding: [40, 40] });
    return () => { group.remove(); };
  }, [images, buildings, onSelect, center, boundary]);
  useEffect(() => {
    here.current?.remove();
    if (current) here.current = L.circleMarker([current.lat, current.lng], { radius: 11, color: "#a93d27", weight: 4, className: "here" }).addTo(map.current!);
  }, [current]);
  return <div ref={el} role="region" aria-label="Campus map" className="isolate h-[45dvh] lg:h-[65dvh]" />;
}
