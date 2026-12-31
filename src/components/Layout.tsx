import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
const links = [["colleges","Colleges"],["how","How it works"],["about","About"]];
export default function Layout() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash, pathname]);
  return (<>
    <header className="bg-ink text-paper">
      <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 p-4">
        <Link to="/" className="font-display text-lg">Campus Explorer VZM</Link>
        <div className="flex gap-5 text-sm">
          {links.map(([id,label]) => <Link key={id} to={`/#${id}`} className="hover:text-marigold">{label}</Link>)}
        </div>
      </nav>
    </header>
    <main><Outlet /></main>
    <footer className="bg-ink p-6 text-center text-sm text-paper/80">
      Campus Explorer VZM is an independent project and is not endorsed by the listed colleges.
    </footer>
  </>);
}
