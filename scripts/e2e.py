"""Run `npm run dev` first, then: python scripts/e2e.py"""
from playwright.sync_api import sync_playwright
URL = "http://localhost:5173"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for name, opts in [("desktop", {"viewport": {"width": 1280, "height": 800}}),
                       ("mobile", {"viewport": {"width": 375, "height": 740}, "has_touch": True, "is_mobile": True})]:
        page = b.new_page(**opts)
        logs = []
        page.on("console", lambda m: logs.append(m.text) if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: logs.append(str(e)))
        heading = lambda t: page.get_by_role("heading", name=t).wait_for()
        idle = lambda: page.get_by_text("Loading panorama").wait_for(state="hidden")
        page.goto(URL + "/colleges/mvgr"); page.get_by_text("Try the viewer").click()
        heading("Test point A"); idle()
        # B and C are ahead (real clicks); the return hotspots sit behind the camera.
        for n, ahead in [("B", True), ("C", True), ("B", False), ("A", False)]:
            spot = page.locator(".tour-hotspot button", has_text=f"Go to Test point {n}")
            spot.click() if ahead else spot.dispatch_event("click")
            heading(f"Test point {n}"); idle(); page.wait_for_timeout(900)
        canvas = page.locator(".pnlm-render-container canvas")
        box = canvas.bounding_box(); x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] * .3
        before = canvas.screenshot()
        if name == "desktop":
            page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x - 250, y, steps=8); page.mouse.up()
        else:
            c = page.context.new_cdp_session(page)
            send = lambda t, pts: c.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": pts})
            send("touchStart", [{"x": x, "y": y}])
            for i in range(1, 9): send("touchMove", [{"x": x - i * 20, "y": y}])
            send("touchEnd", [])
        page.wait_for_timeout(1200); dragged = canvas.screenshot(); print(name, "drag", before != dragged)
        page.locator(".pnlm-zoom-in").click(); page.wait_for_timeout(1200); print(name, "zoom", dragged != canvas.screenshot())
        page.get_by_role("button", name="Toggle full screen").click(); page.wait_for_timeout(500)
        print(name, "fullscreen", page.evaluate("!!document.fullscreenElement")); page.evaluate("document.exitFullscreen()")
        print(name, "no h-scroll", page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        page.screenshot(path=f"/tmp/{name}.png")
        print(name, "console", logs)
        page.route("**/sample/b.jpg", lambda r: r.abort()); page.reload(); heading("Test point A"); idle()
        page.get_by_role("button", name="Test point B").last.click(); page.get_by_role("alert").wait_for()
        print(name, "missing image handled", page.get_by_role("heading", name="Test point A").is_visible())
        page.goto(URL + "/tours/nope"); page.get_by_text("Tour not found").wait_for(); print(name, "bad tour handled")
        page.get_by_text("Back to college directory").click(); heading("College directory"); print(name, "back ok")
    b.close()
