"""Mocked API test (fixtures are not real imagery).
Start: VITE_MAPILLARY_TOKEN=test-token npm run dev   Run: python scripts/e2e_explore.py"""
from playwright.sync_api import sync_playwright
FIX = {"data": [{"id": "1", "geometry": {"coordinates": [83.4044, 18.06]}, "captured_at": 1712980800000, "is_pano": False, "camera_type": "perspective"},
    {"id": "2", "geometry": {"coordinates": [83.4074, 18.063]}, "captured_at": 1712980800000, "is_pano": True, "camera_type": "spherical"}]}
RING = {"elements": [{"tags": {"name": "MVGR test outline"}, "geometry": [{"lat": a, "lon": o} for a, o in [(18.058, 83.402), (18.058, 83.406), (18.062, 83.406), (18.062, 83.402)]]}]}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    for width, status in [(1280, 200), (375, 200), (375, 401), (375, 0)]:
        g = b.new_page(viewport={"width": width, "height": 800}); errors = []
        g.on("pageerror", lambda e: errors.append(str(e)))
        g.route("**/graph.mapillary.com/**", lambda r: r.abort())
        g.route("**/graph.mapillary.com/images?*bbox*", lambda r: r.abort() if status == 0 else r.fulfill(status=status, json=FIX))
        g.route("**/overpass-api.de/**", lambda r: r.fulfill(json=RING) if "amenity" in (r.request.post_data or "") else r.abort())
        seen = []; g.on("request", lambda r: seen.append(r.url))
        g.goto("http://localhost:5173/explore/mvgr")
        if status == 200:
            g.get_by_text("2 images found").wait_for(); g.locator(".img-dot").first.click()
            g.get_by_text("Standard photo (").wait_for(); g.locator(".here").wait_for(state="attached")
            g.get_by_role("alert").wait_for()
            assert g.evaluate("document.querySelector('.mapillary-viewer').clientHeight") > 300
            g.locator(".img-dot").nth(1).click(); g.get_by_text("360° panorama").wait_for(); g.get_by_text("Outside the campus outline").wait_for()
            g.wait_for_timeout(1000)
            for i in "12": assert any("graph.mapillary.com" in u and "bbox" not in u and (f"/{i}?" in u or f"image_ids={i}" in u) for u in seen), [u[:150] for u in seen if "graph" in u]
            g.get_by_role("checkbox").check(); assert g.locator(".img-dot").count() == 1
            print(width, "viewer sized, both ids requested, 360 + outside + filter ok")
        else:
            g.get_by_text("HTTP 401" if status else "Failed to fetch").wait_for(); print(width, "API failure shown", status)
        print(" no h-scroll", g.evaluate("document.documentElement.scrollWidth<=innerWidth"), "page errors", errors)
    b.close()
