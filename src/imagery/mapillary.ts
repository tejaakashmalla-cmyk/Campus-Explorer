export interface LatLng { lat: number; lng: number }
export interface StreetImage extends LatLng {
  id: string; capturedAt: number; isPano: boolean; cameraType: string; creator?: string;
}
export const token: string = import.meta.env.VITE_MAPILLARY_TOKEN ?? "";

/** Box around the centre, under the API's 0.01 square degree limit. */
export const bounds = ({ lat, lng }: LatLng, d = 0.004) => ({ w: lng - d, s: lat - d, e: lng + d, n: lat + d });

// Other providers (Street View, uploads) can return the same StreetImage shape.
export async function searchMapillary(center: LatLng, signal?: AbortSignal): Promise<StreetImage[]> {
  if (!token) throw new Error("Mapillary is not configured. Set VITE_MAPILLARY_TOKEN and restart.");
  const b = bounds(center);
  const q = new URLSearchParams({
    access_token: token, limit: "1000", bbox: [b.w, b.s, b.e, b.n].join(","),
    fields: "id,geometry,computed_geometry,captured_at,is_pano,camera_type,creator",
  });
  const res = await fetch(`https://graph.mapillary.com/images?${q}`, { signal });
  if (!res.ok) throw new Error(`Mapillary request failed (HTTP ${res.status}). Check the token or try again.`);
  const { data = [] } = await res.json();
  return data.flatMap((i: any) => {
    const p = (i.computed_geometry ?? i.geometry)?.coordinates;
    return p ? [{ id: String(i.id), lng: p[0], lat: p[1], capturedAt: i.captured_at,
      isPano: !!i.is_pano, cameraType: i.camera_type ?? "unknown", creator: i.creator?.username }] : [];
  });
}
