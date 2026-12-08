# Phase 6: Offline China–Korea Map

Phase 6 replaces the schematic route preview as the expanded map with a fully
offline PMTiles + MapLibre vector map. The inspector and focus view keep the
lightweight SVG thumbnail; MapLibre is mounted only while the map panel is open.

This map is a **planned route** source, not actual vessel tracking. Phase 6.2
adds the separate 物流追踪 contract and an honest “未接入” state; see
[phase-6.2-tracking-foundation.md](phase-6.2-tracking-foundation.md).

## Asset

`assets/east-asia.pmtiles` is a 27 MB extract of the Protomaps Basemap daily
build for **2026-12-06**:

- bbox: `105,20,135,45` (China, Korea, adjacent seas, Taiwan, western Japan)
- zoom: 0–8
- layers: `earth`, `water`, `landcover`, `landuse`, `roads`, `boundaries`,
  `places`, `pois`
- source: `https://build.protomaps.com/20261206.pmtiles`
- license: ODbL, © OpenStreetMap contributors · Protomaps Basemap
- sha256: `369dc6f7a4d8271860241a490988f39afdef267485bb52c6fc1c40512d0d8c19`

The asset is committed so normal builds need neither network access nor a
PMTiles toolchain.

### Rebuilding

Install the [go-pmtiles](https://github.com/protomaps/go-pmtiles) CLI, then:

```bash
pmtiles --version
npm run build:map
```

`scripts/build-map.mjs` runs `pmtiles extract` with the bbox/maxzoom above and
writes `assets/east-asia.meta.json` with source, size, SHA-256, attribution, and
the boundary-review note. Override `PROTOMAPS_URL`, `MAP_BBOX`,
`MAP_MAXZOOM`, or `PMTILES_BIN` when needed. `node scripts/build-map.mjs
--meta-only` refreshes the metadata for an existing archive.

## Host route

`GET /trade-flow/assets/map.pmtiles` (exact path, owner-only, same-origin):

- `GET` / `HEAD` only; other methods return 405.
- full request: `200`, `content-length`, `accept-ranges: bytes`,
  `content-type: application/vnd.pmtiles`, `cache-control: public, max-age=604800`.
- single byte range: `206` with `content-range` and exact body slice.
- suffix (`bytes=-4096`) and open (`bytes=1000-`) ranges are supported.
- invalid, unsatisfiable, multiplexed ranges: `416` with
  `content-range: bytes */<size>`.
- `If-None-Match` returns `304` against the size/mtime ETag.
- missing asset: `404 map-unavailable`; the client falls back to the SVG.
- no path input reaches the file system; the route serves one configured file.

The route is registered separately from `/trade-flow/api` and does not change
the existing API prefix or auth boundary.

Config:

```ts
mapFile?: string // absolute override; defaults to the bundled asset
```

## Route data

The route layer is no longer a hand-drawn curve:

- Port coordinates follow the **NGA World Port Index (Pub. 150)** where a
  matching entry exists. Shenzhen uses the Shekou terminal; Yantian is a separate
  catalog entry, so “深圳/蛇口” and “盐田” produce different starts.
- Every supported port pair is precomputed offline with **searoute-ts** on the
  **Eurostat marnet 20 km** network. The resulting 361 routes live in
  [src/shared/sea-routes.ts](../src/shared/sea-routes.ts), keyed by
  `originId:destinationId`, with the distance in kilometres.
- `npm run build:sea-routes` regenerates the table from
  [scripts/build-sea-routes.ts](../scripts/build-sea-routes.ts). The generator
  imports the same port catalog, uses `appendOriginDestination`, and keeps the
  exact WPI endpoints. The Incheon↔Pyeongtaek pair is a manual short coastal leg
  because both ports snap to the same 20 km network vertex.
- The map header shows the route distance and marks unmatched or fallback routes
  with `示意`. Only a missing table entry uses the old quadratic fallback.

This is a **shortest navigable sea path**, not an AIS track of the exact
commercial lane. It avoids land through the Eurostat network, but it does not
know weather, draft, traffic separation schemes, or temporary notices.

## Client

`src/client/components/MapPanel.tsx`:

- Registers the PMTiles protocol once and opens the archive through
  `pmtiles://<same-origin absolute URL>`.
- Builds a Ledger style from `@protomaps/basemaps` layers, removes every
  `symbol` layer, and adds a `places` circle layer. All labels are HTML markers;
  no glyph server or network font is required.
- Adds origin/destination markers and six reference ports (上海、宁波、青岛、釜山、
  仁川、光阳) as HTML labels. Reference labels appear at zoom ≥ 4.8.
- Draws the precomputed sea path as a GeoJSON line with a paper casing and
  oxblood dashed stroke; a vessel marker moves along the path and the dash phase
  advances.
- Fits the route on open and whenever the saved lane changes.
- Rebuilds the style on theme change so the light/dark Ledger palette applies.
- Rebuild option: the map is only mounted while `mapMode` is `split` or `full`.
  Closing or pressing Esc unmounts it and releases the WebGL context.
- Split mode uses a 59/41 workspace grid inside the canvas column; full mode
  covers the workbench. The top bar map button cycles split → full → closed in
  professional mode and toggles full in focus mode.
- `prefers-reduced-motion: reduce` freezes the vessel at 55% of the route and
  disables the dash animation.
- WebGL unavailable: shows the built-in `RouteSketch` and a clear message.
- Asset missing or HEAD failing: shows the same SVG fallback with
  “离线底图未安装”.
- Tile errors after load show a non-blocking “部分底图瓦片加载失败” notice.

MapLibre, PMTiles, and the generated route table are bundled into the client
(`lib/client.raw.js` ≈ 2.4 MB); the map asset is served by the Host, not
duplicated into the bundle.

## Tests and acceptance

- `tests/map-asset.test.ts` — full GET, HEAD, closed/open/suffix ranges, 416,
  304, owner gate, 405, missing file.
- `tests/map-route.test.ts` — port aliases including Shekou/Yantian, real
  searoute endpoints, 361-pair coverage, archive bounds, interpolation, catalog
  integrity.
- `tests/map-style.test.ts` — PMTiles source URL, zero symbol layers, no glyphs,
  places circle layer, Ledger palette.
- `npm run check:all` passes with **214 tests in 25 files** (the extra tests are
  the Phase 6.2 tracking foundation).

Real DSH 0.2.3-alpha.4 acceptance on 2026-12-07 (temporary 3081 instance, same
profile):

- split map rendered at 41% of the workspace column; port labels were
  `深圳, 釜山, 上海, 宁波, 青岛, 仁川, 光阳`.
- the Shenzhen→Busan header showed `约 2,280 km`; the line followed the
  searoute path through the Taiwan Strait and East China Sea instead of the old
  land-crossing curve.
- the asset served full `200` for HEAD and `206` ranges such as
  `bytes 0-16383/28176665`; no console errors.
- vessel marker moved between samples (`947,514` → `957,505`).
- full-screen mode worked; Esc closed the map.
- `--disable-webgl` produced the SVG fallback with the expected message.
- `reducedMotion: reduce` kept the vessel static and the attribution was
  `© OpenStreetMap contributors · Protomaps`.
- focus mode opened the full map and Esc returned to the cockpit.

![Split map](demo/phase-6-map-split.png)

![Full map](demo/phase-6-map-full.png)

![Dark map](demo/phase-6-map-dark.png)

![WebGL fallback](demo/phase-6-map-fallback.png)

## Data sources

- Basemap: Protomaps Basemap daily build, © OpenStreetMap contributors (ODbL).
- Port coordinates: NGA **World Port Index** (Pub. 150), public-domain U.S.
  government data; the HDX mirror was used for extraction. Shenzhen = Shekou;
  Yantian is a separate catalog entry.
- Sea network: Eurostat **SeaRoute** marnet (CTA global shipping lane network
  plus AIS-based European coastal lines), consumed through the MIT-licensed
  `searoute-ts` 20 km network.
- Route table: `npm run build:sea-routes` generates
  [src/shared/sea-routes.ts](../src/shared/sea-routes.ts) for all 19 × 19 port
  pairs (361 entries). The generator is a dev-only dependency; normal builds
  and the Host do not need searoute-ts.

## Known limits

- The archive stops at z8; MapLibre overzooms tiles beyond that but labels and
  roads do not gain detail.
- Only key ports have labels. A full place-label layer would require a glyph
  asset or a much larger DOM marker set.
- The route is a shortest maritime network path (Eurostat marnet 20 km), not an
  AIS commercial track; it does not consider weather, draft, TSS, or temporary
  notices. Unknown ports fall back to 上海 → 釜山 with a “示意” label.
- Route edits are not yet a UI feature. The table is regenerated from the port
  catalog; a future phase can add per-process waypoint overrides and an
  authoritative MSA/KHOA route import.
- Boundary presentation follows the Protomaps/OSM extract; review it separately
  before public release. The map is marked “不用于导航”.
- Online tiles / 天地图 are intentionally not included in this phase.
- Theme changes recreate the MapLibre instance; this is slower than a style diff
  but keeps one WebGL context and guarantees a clean palette.
