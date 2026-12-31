import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PanoramaViewer from "../tour/PanoramaViewer";
import { loadTour, type Tour } from "../tour/tour";

export default function TourPage() {
  const { tourId = "" } = useParams();
  const [tour, setTour] = useState<Tour>();
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    setTour(undefined); setError("");
    loadTour(tourId).then(t => alive && setTour(t)).catch(e => alive && setError(e.message));
    return () => { alive = false; };
  }, [tourId]);
  return (
    <section className="mx-auto max-w-5xl px-4 py-4">
      <Link to="/#colleges" className="underline">Back to college directory</Link>
      <h1 className="my-2 text-2xl">{tour?.title ?? "Virtual tour"}</h1>
      {error ? <p role="alert">{error}</p> : tour ? <PanoramaViewer key={tour.id} tour={tour} /> : <p role="status">Loading tour…</p>}
    </section>
  );
}
