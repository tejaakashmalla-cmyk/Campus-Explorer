import { lazy, Suspense, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import CollegePage from "./pages/CollegePage";
import TourPage from "./pages/TourPage";
import "./index.css";
const ExplorePage = lazy(() => import("./pages/ExplorePage"));
createRoot(document.getElementById("root")!).render(
  <StrictMode><BrowserRouter><Routes><Route element={<Layout/>}>
    <Route index element={<Home/>}/>
    <Route path="colleges/:slug" element={<CollegePage/>}/>
    <Route path="tours/:tourId" element={<TourPage/>}/>
    <Route path="explore/:slug" element={<Suspense fallback={<p className="p-8">Loading map…</p>}><ExplorePage/></Suspense>}/>
    <Route path="*" element={<p className="p-8">Page not found.</p>}/>
  </Route></Routes></BrowserRouter></StrictMode>
);
