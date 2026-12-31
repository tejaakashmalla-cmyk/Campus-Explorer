import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useColleges } from "../data/useColleges";
import CampusMap from "../imagery/CampusMap";
import MapillaryViewer from "../imagery/MapillaryViewer";
import { searchMapillary, type StreetImage } from "../imagery/mapillary";
import { inside, searchBoundary, type Ring } from "../imagery/boundary";
import { searchBuildings, type Building } from "../imagery/buildings";

export default function ExplorePage() {
  const { slug } = useParams();
  const college = useColleges().data?.find(c => c.slug === slug);
  const center = college?.center;
  const [images, setImages] = useState<StreetImage[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [status, setStatus] = useState("Searching Mapillary…");
  const [buildingNote, setBuildingNote] = useState("");
  const [selected, setSelected] = useState<string>();
  const [position, setPosition] = useState<{ lat: number; lng: number }>();
  const [boundary, setBoundary] = useState<Ring | null>(null);
  const [insideOnly, setInsideOnly] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!center) return;
    const c = new AbortController();
    setImages([]); setStatus("Searching Mapillary…"); setSelected(undefined); setPosition(undefined);
    searchMapillary(center, c.signal)
      .then(r => { setImages(r); setStatus(r.length ? `${r.length} images found, ${r.filter(i => i.isPano).length} of them 360°.` : "No Mapillary imagery found in this area."); })
      .catch(e => { if (!c.signal.aborted) setStatus(e.message); });
    searchBuildings(center, c.signal)
      .then(b => { setBuildings(b); setBuildingNote(b.length ? "" : "No named buildings are mapped here yet."); })
      .catch(() => { if (!c.signal.aborted) setBuildingNote("Building names couldn’t load."); });
    searchBoundary(center, c.signal).then(setBoundary).catch(() => { if (!c.signal.aborted) setBoundary(null); });
    return () => c.abort();
  }, [center, attempt]);

  const select = useCallback((i: StreetImage) => { setSelected(i.id); setPosition(i); }, []);
  const onMove = useCallback((id: string, lat: number, lng: number) => { setSelected(id); setPosition({ lat, lng }); }, []);
  const shown = useMemo(() => insideOnly && boundary ? images.filter(i => inside(i, boundary)) : images, [images, boundary, insideOnly]);
  const info = images.find(i => i.id === selected);

  if (!center) return <p className="p-8">No map area is set for this college yet. <Link to="/#colleges" className="underline">Back to colleges</Link></p>;
  return (
    <section className="mx-auto max-w-7xl px-4 py-4">
      <Link to="/#colleges" className="underline">Back to college directory</Link>
      <h1 className="my-2 text-2xl">{college.name}: street-level imagery</h1>
      <p role="status">{status} <button onClick={() => setAttempt(a => a + 1)} className="underline">Search again</button></p>
      <p className="text-sm">Red markers are 360°, green are standard photos. {boundary
        ? <label><input type="checkbox" checked={insideOnly} onChange={e => setInsideOnly(e.target.checked)} /> Show only inside the campus outline (faded markers are outside)</label>
        : "No campus outline is available, so inside and outside are not classified."}</p>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <div className="min-w-0">
          <CampusMap center={center} images={shown} boundary={boundary} buildings={buildings} current={position} onSelect={select} />
          <p className="text-sm">{buildingNote} Markers show the search area, which may extend past the campus boundary.</p>
        </div>
        <div className="min-w-0">
          {selected ? <MapillaryViewer imageId={selected} onMove={onMove} />
            : <p className="grid h-[55dvh] place-items-center bg-ink p-6 text-center text-paper lg:h-[65dvh]">Select a marker to view its photo.</p>}
          {selected && <p className="mt-2 text-sm">
            {info ? <>{boundary && !inside(info, boundary) && <strong>Outside the campus outline. </strong>}{info.isPano ? "360° panorama" : `Standard photo (${info.cameraType})`}, captured {new Date(info.capturedAt).toLocaleDateString("en-IN", { dateStyle: "long" })}{info.creator && ` by ${info.creator}`}. </> : "Details for this image are outside the search results. "}
            <a className="underline" target="_blank" rel="noreferrer" href={`https://www.mapillary.com/app/?pKey=${selected}`}>View on Mapillary</a> (CC BY-SA 4.0)
          </p>}
        </div>
      </div>
    </section>
  );
}
