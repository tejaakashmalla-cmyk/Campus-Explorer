import { bounds, type LatLng } from "./mapillary";
export type Ring = [number, number][]; // [lat, lng]

export function inside({ lat, lng }: LatLng, ring: Ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ay, ax] = ring[i], [by, bx] = ring[j];
    if (ay > lat !== by > lat && lng < ((bx - ax) * (lat - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

/** Campus outline from OpenStreetMap, or null if none is mapped. Never guessed. */
export async function searchBoundary(center: LatLng, signal?: AbortSignal): Promise<Ring | null> {
  const b = bounds(center);
  const query = `[out:json][timeout:20];way["amenity"~"^(college|university)$"](${b.s},${b.w},${b.n},${b.e});out geom;`;
  const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: new URLSearchParams({ data: query }), signal });
  if (!res.ok) throw new Error("Boundary lookup failed.");
  const rings = (await res.json()).elements.map((e: any) => ({ name: e.tags?.name ?? "", ring: (e.geometry ?? []).map((p: any) => [p.lat, p.lon]) as Ring }));
  return (rings.find((r: any) => /mvgr|gajapath/i.test(r.name)) ?? rings.find((r: any) => inside(center, r.ring)))?.ring ?? null;
}
