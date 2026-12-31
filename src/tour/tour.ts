export interface Hotspot { targetId: string; yaw: number; pitch: number; label?: string }
export interface Scene {
  id: string; title: string; locationLabel: string; imageUrl: string;
  initialYaw?: number; lat?: number; lng?: number; hotspots: Hotspot[];
}
export interface Tour { id: string; title: string; startSceneId: string; scenes: Scene[] }

export function parseTour(data: unknown): Tour {
  const t = data as Tour;
  if (!t || typeof t.title !== "string" || !Array.isArray(t.scenes) || !t.scenes.length) throw new Error("Tour has no scenes.");
  const ids = new Set(t.scenes.map(s => s.id));
  if (ids.size !== t.scenes.length) throw new Error("Scene ids must be unique.");
  if (!ids.has(t.startSceneId)) throw new Error("Starting scene is missing.");
  for (const s of t.scenes) {
    if (!s.id || !s.title || !s.imageUrl || !Array.isArray(s.hotspots)) throw new Error("A scene is incomplete.");
    if (s.hotspots.some(h => !ids.has(h.targetId) || !Number.isFinite(h.yaw) || !Number.isFinite(h.pitch)))
      throw new Error(`Scene "${s.id}" has a broken hotspot.`);
  }
  return t;
}

// Replace this URL with the REST endpoint in Phase 6.
export async function loadTour(id: string) {
  const res = await fetch(`/tours/${encodeURIComponent(id)}.json`);
  if (!res.ok) throw new Error("Tour not found.");
  return parseTour(await res.json().catch(() => { throw new Error("Tour not found."); }));
}

/** Rejects if the image is unavailable or not a 2:1 equirectangular frame. */
export const checkPanorama = (url: string) => new Promise<void>((resolve, reject) => {
  const img = new Image();
  img.onload = () => Math.abs(img.naturalWidth / img.naturalHeight - 2) < 0.02
    ? resolve() : reject(new Error("This image is not a full 2:1 equirectangular panorama."));
  img.onerror = () => reject(new Error("This panorama image is unavailable or invalid."));
  img.src = url;
});
