import { useEffect, useRef, useState } from "react";
import "pannellum";
import "pannellum/build/pannellum.css";
import "./viewer.css";
import { checkPanorama, type Tour } from "./tour";

export default function PanoramaViewer({ tour }: { tour: Tour }) {
  const frame = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const goRef = useRef<(id: string) => void>(() => {});
  const [sceneId, setSceneId] = useState(tour.startSceneId);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const scene = tour.scenes.find(s => s.id === sceneId)!;
  const find = (id: string) => tour.scenes.find(s => s.id === id)!;

  useEffect(() => {
    let viewer: any, alive = true, request = 0;
    const open = (id: string) => {
      if (viewer) return viewer.loadScene(id);
      viewer = (window as any).pannellum.viewer(mount.current, {
        default: { firstScene: id, autoLoad: true, sceneFadeDuration: 700, showFullscreenCtrl: false },
        scenes: Object.fromEntries(tour.scenes.map(s => [s.id, {
          type: "equirectangular", panorama: s.imageUrl, yaw: s.initialYaw ?? 0,
          hotSpots: s.hotspots.map(h => ({
            yaw: h.yaw, pitch: h.pitch, cssClass: "tour-hotspot",
            createTooltipFunc: (el: HTMLElement) => {
              const b = document.createElement("button");
              b.type = "button";
              b.textContent = h.label ?? `Go to ${find(h.targetId).title}`;
              b.onclick = () => goRef.current(h.targetId);
              el.appendChild(b);
            },
          })),
        }])),
      });
      viewer.on("load", () => setBusy(false));
      viewer.on("error", (m: string) => { setBusy(false); setError(String(m)); });
    };
    goRef.current = async (id: string) => {
      const mine = ++request;
      setBusy(true); setError("");
      try {
        await checkPanorama(find(id).imageUrl);
        if (!alive || mine !== request) return;
        open(id); setSceneId(id);
      } catch (e) {
        if (alive && mine === request) { setBusy(false); setError((e as Error).message); }
      }
    };
    goRef.current(tour.startSceneId);
    return () => { alive = false; viewer?.destroy(); };
  }, [tour]);

  const toggleFullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen();

  return (
    <div ref={frame} className="flex flex-col bg-ink text-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 p-3">
        <div aria-live="polite">
          <h2 className="text-xl">{scene.title}</h2>
          <p className="text-sm">{scene.locationLabel}</p>
        </div>
        {document.fullscreenEnabled && <button onClick={toggleFullscreen} className="rounded-full border border-marigold px-4 py-2">Toggle full screen</button>}
      </div>
      <div className="relative min-h-[60dvh] flex-1">
        <div ref={mount} className="absolute! inset-0" />
        {busy && <p role="status" className="absolute left-1/2 top-3 -translate-x-1/2 rounded bg-ink px-3 py-1">Loading panorama…</p>}
        {error && <p role="alert" className="absolute inset-x-3 bottom-3 rounded bg-laterite p-3 text-white">{error} Choose another viewpoint below.</p>}
      </div>
      <nav aria-label="Viewpoints" className="flex flex-wrap gap-2 p-3">
        {tour.scenes.map(s => <button key={s.id} aria-current={s.id === sceneId || undefined} onClick={() => goRef.current(s.id)}
          className="rounded-full border border-paper px-3 py-1 aria-current:bg-marigold aria-current:text-ink">{s.title}</button>)}
      </nav>
    </div>
  );
}
