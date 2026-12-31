import { bounds, type LatLng } from "./mapillary";
export interface Building extends LatLng { name: string }
/** Named buildings mapped in OpenStreetMap; may include neighbours of the campus. */
export async function searchBuildings(center: LatLng, signal?: AbortSignal): Promise<Building[]> {
  const b = bounds(center);
  const query = `[out:json][timeout:20];nwr["building"]["name"](${b.s},${b.w},${b.n},${b.e});out center;`;
  const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: new URLSearchParams({ data: query }), signal });
  if (!res.ok) throw new Error("Building lookup failed.");
  return (await res.json()).elements.map((e: any) => ({ name: e.tags.name, lat: e.center?.lat ?? e.lat, lng: e.center?.lon ?? e.lon }));
}
