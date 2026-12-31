// Real API check: node --env-file=.env.local scripts/check-mapillary.mjs
const bbox = [83.4004, 18.056, 83.4084, 18.064];
const res = await fetch(`https://graph.mapillary.com/images?fields=id,captured_at,is_pano&limit=1000&bbox=${bbox}&access_token=${process.env.VITE_MAPILLARY_TOKEN}`);
const { data = [], error } = await res.json();
if (!res.ok) throw new Error(error?.message ?? res.status);
const days = new Set(data.map(i => new Date(i.captured_at).toISOString().slice(0, 10)));
console.log({ images: data.length, panoramas: data.filter(i => i.is_pano).length, captureDates: [...days] });
