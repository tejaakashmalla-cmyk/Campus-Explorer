import { useEffect, useRef, useState } from "react";
import { Viewer } from "mapillary-js";
import "mapillary-js/dist/mapillary.css";
import { token } from "./mapillary";

export default function MapillaryViewer({ imageId, onMove }: { imageId: string; onMove: (id: string, lat: number, lng: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const v = new Viewer({ accessToken: token, container: el.current!, component: { cover: false, zoom: true, sequence: true, direction: true } });
      v.on("image", e => { setError(""); onMove(e.image.id, e.image.lngLat.lat, e.image.lngLat.lng); });
      viewer.current = v;
    } catch { setError("This browser can't run the street-level viewer (WebGL is required)."); }
    return () => { viewer.current?.remove(); viewer.current = null; };
  }, [onMove]);
  useEffect(() => {
    viewer.current?.moveTo(imageId).catch(e => { if (e?.name === "CancelMapillaryError") return;
      console.error("Mapillary image", imageId, e);
      setError("This image couldn't be loaded. Choose another marker."); });
  }, [imageId]);
  return (<div className="relative h-[55dvh] bg-ink lg:h-[65dvh]">
    {/* Size explicitly: mapillary.css forces position:relative on this node. */}
    <div ref={el} className="h-full w-full" />
    {error && <p role="alert" className="absolute inset-x-3 top-3 z-10 rounded bg-laterite p-3 text-white">{error}</p>}
  </div>);
}
