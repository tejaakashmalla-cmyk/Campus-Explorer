import { Link } from "react-router-dom";
import { statusLabel, type College } from "../data/colleges";
export default function CollegeCard({ college: c }: { college: College }) {
  return (
    <li className="grid gap-3 border-t-2 border-ink py-6 sm:grid-cols-[1fr_auto] sm:items-center">
      <div>
        <h3 className="text-2xl">{c.name}</h3>
        <p className="font-semibold text-leaf">{c.location}</p>
        <p className="mt-2 max-w-xl">{c.description}</p>
        <p className="mt-1 text-sm">Facilities: {c.facilities.join(", ") || "not yet verified"}</p>
      </div>
      <div className="sm:text-right">
        <p className="mb-2 text-sm font-semibold text-laterite">{statusLabel[c.status]}</p>
        <Link to={`/colleges/${c.slug}`} className="inline-block rounded-full bg-leaf px-5 py-2 text-white hover:bg-ink">
          View tour page
        </Link>
      </div>
    </li>
  );
}
