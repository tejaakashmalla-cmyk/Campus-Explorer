import { useState } from "react";
import { Link } from "react-router-dom";
import CollegeCard from "../components/CollegeCard";
import { useColleges } from "../data/useColleges";
const steps = [["Pick a college","Choose from the directory."],["Start at the gate","Drag to look around in 360°."],["Walk the campus","Follow hotspots or jump from the map."]];
export default function Home() {
  const { data, error } = useColleges();
  const [q, setQ] = useState("");
  const shown = data?.filter(c => `${c.name} ${c.location}`.toLowerCase().includes(q.trim().toLowerCase()));
  const published = data?.filter(c => c.status === "published") ?? [];
  const section = "mx-auto max-w-5xl px-4 py-12";
  return (<>
    <section className="bg-ink text-paper">
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-12">
        <h1 className="max-w-3xl text-5xl leading-none sm:text-7xl">Explore Your Campus Before You Arrive.</h1>
        <p className="mt-5 max-w-lg text-lg">Virtual campus tours for colleges in and around Vizianagaram, built from real 360° captures.</p>
        <Link to="/#colleges" className="mt-7 inline-block rounded-full bg-marigold px-6 py-3 font-semibold text-ink">Browse colleges</Link>
      </div>
      <div aria-hidden className="flex justify-between overflow-hidden border-t border-marigold px-4 py-2 font-display text-marigold">
        {["N","45°","E","135°","S","225°","W","315°","N"].map((d,i) => <span key={i}>{d}</span>)}
      </div>
    </section>
    <section id="colleges" className={section}>
      <h2 className="text-3xl">College directory</h2>
      <label className="mt-4 block">Search by name or place
        <input type="search" value={q} onChange={e => setQ(e.target.value)} className="mt-1 block w-full max-w-sm rounded border border-ink bg-white p-2"/>
      </label>
      {error && <p role="alert" className="mt-4">Colleges couldn’t load. Refresh the page to retry.</p>}
      {!data && !error && <p role="status" className="mt-4">Loading colleges…</p>}
      {shown?.length === 0 && <p className="mt-4">No college matches that search.</p>}
      <ul className="mt-6">{shown?.map(c => <CollegeCard key={c.slug} college={c}/>)}</ul>
    </section>
    <section className={section}>
      <h2 className="text-3xl">Featured virtual tours</h2>
      {published.length ? <ul>{published.map(c => <CollegeCard key={c.slug} college={c}/>)}</ul>
        : <p className="mt-3">No tours are published yet. They appear here once real panoramas are uploaded.</p>}
    </section>
    <section id="how" className={section}>
      <h2 className="text-3xl">How it works</h2>
      <ol className="mt-6 grid gap-6 sm:grid-cols-3">
        {steps.map(([t,d],i) => <li key={t} className="border-l-4 border-marigold pl-4"><h3 className="text-xl">{i+1}. {t}</h3><p>{d}</p></li>)}
      </ol>
    </section>
    <section id="about" className={section}>
      <h2 className="text-3xl">About the platform</h2>
      <p className="mt-3 max-w-xl">Students, parents and visitors can learn a campus layout before travelling. We show only genuine 360° imagery and verified campus details.</p>
    </section>
  </>);
}
