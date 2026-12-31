// Verifies image fields and URL permissions for a few panoramas and photos.
// node --env-file=.env.local scripts/check-image.mjs
const t = process.env.VITE_MAPILLARY_TOKEN;
const api = async path => (await fetch(`https://graph.mapillary.com/${path}&access_token=${t}`)).json();
const list = await api("images?fields=id,is_pano&limit=1000&bbox=83.4004,18.056,83.4084,18.064");
if (!list.data) throw new Error(list.error?.message);
const pick = pano => list.data.filter(i => !!i.is_pano === pano).slice(0, 3);
for (const { id, is_pano } of [...pick(true), ...pick(false)]) {
  const d = await api(`${id}?fields=camera_type,thumb_2048_url`);
  const res = d.thumb_2048_url && await fetch(d.thumb_2048_url);
  console.log(id, is_pano ? "360" : "photo", d.camera_type, res ? `${res.status} ${res.headers.get("content-type")}` : d.error?.message ?? "no URL");
}
