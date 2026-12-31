# Campus Explorer VZM (Phase 1)

Needs Node 20.19+ or 22.12+.

    npm install
    npm run dev
    npm run build

## Tours (Phase 2)

A tour is `public/tours/<id>.json` (shape in `src/tour/tour.ts`). Images must be 2:1 equirectangular. Set `tourId` on a college in `src/data/colleges.ts` to link its tour. `public/tours/sample*` is generated test imagery.

Browser test: with `npm run dev` running, `pip install playwright`, `playwright install chromium`, then `python scripts/e2e.py`.

## Mapillary

Copy `.env.example` to `.env.local`, set `VITE_MAPILLARY_TOKEN`, restart. Real check: `node --env-file=.env.local scripts/check-mapillary.mjs`. The token is visible in the browser.
