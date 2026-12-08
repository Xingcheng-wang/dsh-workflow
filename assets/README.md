# Offline map asset

`east-asia.pmtiles` is a PMTiles vector archive extracted from the
[Protomaps Basemap](https://protomaps.com/basemaps) daily build for
**2026-12-06**. It covers China, Korea, Taiwan, western Japan, and the adjacent
seas.

- bbox: `105,20,135,45`
- zoom: 0–8
- source: `https://build.protomaps.com/20261206.pmtiles`
- extracted with `pmtiles extract --bbox=105,20,135,45 --maxzoom=8`
- size: 28,176,665 bytes
- sha256: `369dc6f7a4d8271860241a490988f39afdef267485bb52c6fc1c40512d0d8c19`
- attribution: © OpenStreetMap contributors (ODbL) · Protomaps Basemap

Do not use this map for navigation. Boundary presentation follows the OSM /
Protomaps extract and needs a separate review before any public release.

Regenerate with `npm run build:map` after installing the
[go-pmtiles](https://github.com/protomaps/go-pmtiles) CLI. `assets/east-asia.meta.json`
is written by `scripts/build-map.mjs` and is the machine-readable record of this
asset.

The sea route table is separate from this archive: see
`src/shared/sea-routes.ts` and `docs/phase-6-map.md`. It is generated from the
NGA World Port Index coordinates with searoute-ts / Eurostat marnet; this
PMTiles file only supplies the basemap geometry.
