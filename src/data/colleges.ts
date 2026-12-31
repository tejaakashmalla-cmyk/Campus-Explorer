export type TourStatus = "awaiting-imagery" | "draft" | "published";
export interface College {
  slug: string; name: string; location: string; description: string;
  website?: string; facilities: string[]; status: TourStatus; tourId?: string; center?: { lat: number; lng: number };
}
export const statusLabel: Record<TourStatus, string> = {
  "awaiting-imagery": "360° imagery needed", draft: "In preparation", published: "Tour available",
};
const colleges: College[] = [
  { slug: "mvgr", name: "MVGR College of Engineering",
    location: "Chintalavalasa, Vizianagaram",
    description: "Autonomous engineering college established in 1997, on the Vijayaram Nagar campus.",
    website: "https://www.mvgrce.edu.in", center: { lat: 18.06, lng: 83.4044 }, /* college disclosure, 2022 */ facilities: [], status: "awaiting-imagery" },
  { slug: "jntugv", name: "JNTU-GV College of Engineering",
    location: "Dwarapudi, Vizianagaram",
    description: "Constituent engineering college of JNTU-GV, established in 2007.",
    website: "https://jntugvcev.edu.in", facilities: [], status: "awaiting-imagery" },
];
// Async so Phase 6 can swap in the REST API without touching pages.
export const getColleges = async () => colleges;
