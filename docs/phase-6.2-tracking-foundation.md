# Phase 6.2: Logistics Tracking Foundation

The customer has not provided the internal logistics system's URL, login method,
or a query-result sample yet. This phase therefore stops at the integration seam:
the workbench can define what a tracking provider must return, show an honest
“未接入” state, and refuse to display invented vessel positions or statuses.

**No crawler or tracking provider is connected yet.** The actual-track map layer
is intentionally not implemented until real data exists.

## What is implemented

### Tracking contract

`src/shared/tracking.ts` defines:

```ts
interface TrackingQuery {
  bookingNo?: string
  blNo?: string
  containerNo?: string
  vesselName?: string
  voyageNo?: string
  imo?: string
  mmsi?: string
}

interface TrackPoint {
  lon: number
  lat: number
  at: string
  speed?: number
  course?: number
  status?: string
}

interface PortCall {
  portCode?: string
  portName: string
  terminal?: string
  eta?: string
  etd?: string
  ata?: string
  atd?: string
  status?: string
}

interface TrackingSnapshot {
  source: string
  sourceUrl?: string
  fetchedAt: string
  query: TrackingQuery
  vessel?: { name?: string; voyage?: string; imo?: string; mmsi?: string }
  route: TrackPoint[]
  current?: TrackPoint
  ports: PortCall[]
  status?: string
  rawSnapshotId?: string
}
```

Every field beyond the query is optional. A provider that has no position must
omit `current`; a provider with no track must return `route: []`; a provider
without a status must omit `status`. The UI renders those gaps as “系统未返回”.

`normalizeTrackingQuery` accepts only the seven known fields, trims values,
caps each at 128 characters, and requires at least one non-empty condition.

### Provider seam

`src/host/tracking/service.ts`:

```ts
interface TrackingProvider {
  id: string
  configured: boolean
  query(query: TrackingQuery, signal: AbortSignal): Promise<TrackingSnapshot>
}
```

`UnconfiguredTrackingProvider` is the current default. It rejects every query
with `tracking-not-configured`; it never returns a placeholder snapshot.

The next provider will be `InternalWebTrackingProvider`, implemented once the
customer supplies access details and a redacted sample. It will use the internal
system's JSON endpoint where possible, or an authorized session with an HTML
parser/Playwright fallback. It must pass the source response through the
contract above without inventing missing values.

### API

| Method | Path | Behavior |
|---|---|---|
| `GET` | `/trade-flow/api/tracking/status` | `{ provider, configured }` |
| `POST` | `/trade-flow/api/tracking/query` | 200 `{ status: 'ok', snapshot }` when configured; 503 `tracking-not-configured` now |

Query errors return 400 `invalid-tracking-query`. Provider failures return 502
`tracking-unavailable`. All routes remain owner-only.

### UI

The inspector now has a **物流追踪** tab:

- Provider badge: 未接入 / 已接入.
- Seven query fields: 订舱号、提单号、箱号、船名、航次、IMO、MMSI.
- While unconfigured, all inputs and the query button are disabled, with the
  message “内部物流系统尚未接入。等待系统地址、登录方式和查询结果样本后再启用实际船位。”
- The panel explicitly says missing fields stay missing and are never replaced by
  planned routes or time-based guesses.
- Once a provider returns a snapshot, the panel renders source, fetch time,
  status, vessel identity, current position, route point count, and port calls.
  It still does not draw a map from absent data.

### Planned route labeling

The existing MapLibre map is now labelled **计划航线 · 中韩海运网络** and its
footer says **计划航线 · 推算值 · 不代表实际船位**. This keeps the searoute
planning layer separate from real tracking. The tracking tab does not mount the
map.

## Required customer inputs

Before the crawler can be implemented:

1. Internal system base URL and query-page path.
2. Query key(s): booking, B/L, container, vessel+voyage, IMO/MMSI.
3. Authentication: SSO, cookie, token, API key, or a service account.
4. Whether the page is server-rendered or JS-rendered; whether an XHR/JSON
   endpoint appears in the browser Network tab.
5. A redacted sample response (HTML or JSON) for one shipment.
6. Which actual fields exist: route points, current position, speed/course,
   port calls, ETA/ETD, status.
7. Polling permission and rate limit.
8. Authorization confirmation for read-only access.

Credentials must stay outside the repository and the client bundle.

## Tests

- `tests/tracking.test.ts`
  - sparse query normalization, unknown/malformed fields;
  - unconfigured provider rejects without inventing data;
  - configured provider result passes through unchanged;
  - status/query API, 503 `tracking-not-configured`, 400 empty query, 200
    configured snapshot, guest 403.

`npm run check:all` passes with **214 tests in 25 files**.

Real DSH acceptance on the 3081 instance:

- 物流追踪 tab visible; badge `未接入`.
- all seven inputs disabled; query button disabled; no `.tf-map` mounted.
- `/trade-flow/api/tracking/status` returned
  `{ "provider": "unconfigured", "configured": false }`.
- no browser console errors.

![Tracking foundation](demo/phase-6-tracking.png)

## Next phase

When access arrives:

1. Add `InternalWebTrackingProvider` with an authorized session.
2. Save redacted raw snapshots plus parser version; normalize to
   `TrackingSnapshot`.
3. Add a fixture parser test with the customer's sample.
4. Add refresh/polling and SSE.
5. Only then add the **actual track** layer to the map: actual points, current
   position, port calls, source time, and “no data” states. Never fall back to
   the planned route for tracking.
