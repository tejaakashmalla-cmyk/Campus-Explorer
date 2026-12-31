import { Link, useParams } from "react-router-dom";
import { statusLabel } from "../data/colleges";
import { useColleges } from "../data/useColleges";
export default function CollegePage() {
  const { slug } = useParams();
  const { data, error } = useColleges();
  const c = data?.find(x => x.slug === slug);
  if (!c) return <p className="p-8">{error ? "This college couldn’t load." : data ? "College not found." : "Loading…"} <Link to="/" className="underline">Go home</Link></p>;
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <Link to="/#colleges" className="underline">Back to colleges</Link>
      <h1 className="mt-4 text-4xl">{c.name}</h1>
      <p>{c.location}</p>
      <div className="mt-6 grid min-h-[55vh] place-items-center rounded-lg bg-ink p-6 text-center text-paper">
        <div><h2 className="text-2xl text-marigold">{statusLabel[c.status]}</h2>
        <p className="mt-2">A genuine equirectangular panorama must be uploaded for this campus.</p></div>
      </div>
      {c.center && <Link to={`/explore/${c.slug}`} className="mr-4 mt-4 inline-block font-semibold underline">Explore street-level imagery</Link>}
      {c.tourId
        ? <Link to={`/tours/${c.tourId}`} className="mr-4 mt-4 inline-block underline">Enter virtual tour</Link>
        : <Link to="/tours/sample" className="mr-4 mt-4 inline-block underline">Try the viewer with test imagery</Link>}
      {c.website && <a href={c.website} target="_blank" rel="noreferrer" className="mt-4 inline-block underline">Official college website</a>}
    </section>
  );
}
