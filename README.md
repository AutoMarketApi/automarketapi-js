# AutoMarketAPI TypeScript / Node.js SDK

[![Node.js 18+](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-brightgreen.svg)](package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Official, zero-dependency TypeScript and Node.js SDK for **[AutoMarketAPI](https://automarketapi.com)** — query **8M+ live verified vehicle listings** across **21 countries & 28 automotive portals** with normalized EUR and native multi-currency pricing, electric vehicle (EV) battery and charging specs, and cross-portal deduplication (`sources[]` & `source_urls{}`).

- **API Documentation:** [https://automarketapi.com/docs](https://automarketapi.com/docs)
- **REST Base URL:** `https://api.automarketapi.com`
- **Hosted MCP Endpoint:** `https://api.automarketapi.com/mcp`
- **API Keys & Free Trial:** [https://automarketapi.com](https://automarketapi.com)
- **Support:** [support@automarketapi.com](mailto:support@automarketapi.com)

---

## Key Features

- **Zero Runtime Dependencies:** Uses native `fetch` and `AbortController` in Node.js 18+ (ESM + full TypeScript `.d.ts` definitions).
- **8M+ Active Verified Vehicles:** Unified real-time access across 21 countries in Europe, North America, and Japan, covering 28 automotive portals.
- **11 Native Currencies + EUR Normalization:** Filter and inspect `price_eur`, `price_original`, `currency`, `previous_price_eur`, and `price_evaluation` across `EUR`, `GBP`, `USD`, `CAD`, `JPY`, `CHF`, `PLN`, `SEK`, `NOK`, `DKK`, and `CZK`.
- **Cross-Portal Deduplication:** Every vehicle includes `sources[]` (all portals currently listing that vehicle) and `source_urls{}` (direct listing URL per portal).
- **EV & Technical Spec Filters:** Filter by `min_battery_kwh`, `max_co2`, `min_power_hp`, `max_power_hp`, `drivetrain`, `accident_free`, `seller_type`, `options`, and `discount`.
- **Regional Route Helpers:** Built-in helpers for Europe, Germany, mobile.de, UK, US, Canada, Japan, Nordics, Poland, Switzerland, Spain, Italy, France, Netherlands, Czechia, Slovakia, Portugal, and Romania.
- **Safe Pagination Iterator:** `iterSearch()` automatically iterates across pages while enforcing API bounds (`limit` 1–60, `offset < 2400`).
- **Typed Error Hierarchy:** Clean classes for `AuthenticationError`, `RateLimitError` (with `retryAfter`), `NotFoundError`, `ValidationError`, and `APIError`.

---

## Installation

```bash
npm install github:AutoMarketApi/automarketapi-js
```

Requires **Node.js 18+** (or any runtime with standard `fetch`, `URL`, and `AbortController`).

---

## Quickstart

```ts
import { AutoMarketClient } from "automarketapi";

// Reads AUTOMARKET_API_KEY from environment if apiKey is omitted
const client = new AutoMarketClient({
  apiKey: process.env.AUTOMARKET_API_KEY,
  // Optional: "x-api-key" (default) or "bearer"
  authHeader: "x-api-key",
});

// Search German listings
const results = await client.searchGermany({
  make: "BMW",
  model: "320d",
  min_year: 2021,
  max_price: 35000,
  accident_free: true,
  sort: "price_asc",
  limit: 10,
});

console.log(`Total found: ${results.total_found} (${results.latency_ms} ms)`);

for (const car of results.cars) {
  console.log(`${car.reg_year} ${car.make} ${car.model} — EUR ${car.price_eur} | portals: ${car.sources?.join(", ")}`);
}

// Fetch complete vehicle details + cross-portal URLs
if (results.cars.length > 0) {
  const detail = await client.getCar(results.cars[0].id);
  console.log(detail.power_kw, detail.equipment, detail.source_urls);
}
```

You can also run the included examples immediately with Node.js (no build step required):

```bash
AUTOMARKET_API_KEY="ama_live_YOUR_API_KEY" node examples/quickstart.mjs
AUTOMARKET_API_KEY="ama_live_YOUR_API_KEY" node examples/ev_comparison.mjs
```

---

## Authentication

AutoMarketAPI supports two authentication header formats:

| Mode | Header Sent | SDK Option |
| --- | --- | --- |
| API Key Header *(default)* | `X-API-Key: <key>` | `authHeader: "x-api-key"` |
| Bearer Token | `Authorization: Bearer <key>` | `authHeader: "bearer"` |

If `apiKey` is omitted from `new AutoMarketClient()`, the SDK automatically reads `process.env.AUTOMARKET_API_KEY`.

---

## Coverage: 21 Countries, 28 Portals, 11 Currencies

| Region / Country | ISO Code | Currency | Regional Helper |
| --- | --- | --- | --- |
| United States | `US` | `USD` | `searchUs()` |
| Germany | `DE` | `EUR` | `searchGermany()`, `searchMobilede()` |
| United Kingdom | `GB` | `GBP` | `searchUk()` |
| Japan | `JP` | `JPY` | `searchJapan()` |
| Italy | `IT` | `EUR` | `searchItaly()` |
| Canada | `CA` | `CAD` | `searchCanada()` |
| Spain | `ES` | `EUR` | `searchSpain()` |
| Switzerland | `CH` | `CHF` | `searchSwiss()` |
| Poland | `PL` | `PLN` | `searchPoland()` |
| Netherlands | `NL` | `EUR` | `searchNetherlands()` |
| Sweden | `SE` | `SEK` | `searchNordics()` |
| Austria | `AT` | `EUR` | `searchEurope()` |
| Norway | `NO` | `NOK` | `searchNordics()` |
| Finland | `FI` | `EUR` | `searchNordics()` |
| Belgium | `BE` | `EUR` | `searchEurope()` |
| France | `FR` | `EUR` | `searchFrance()` |
| Czechia | `CZ` | `CZK` | `searchCzechia()` |
| Denmark | `DK` | `DKK` | `searchNordics()` |
| Slovakia | `SK` | `EUR` | `searchSlovakia()` |
| Portugal | `PT` | `EUR` | `searchPortugal()` |
| Romania | `RO` | `EUR` | `searchRomania()` |

Use `await client.markets()` to query live active vehicle counts and portal lists per country at runtime.

---

## API Reference

### `client.search(options?)` & Regional Helpers

Queries `GET /v1/cars/search` (or the selected regional route).

| Parameter | Type | Description |
| --- | --- | --- |
| `make` | `string` | Vehicle make/brand (comma-separated multi-make supported) |
| `model` | `string` | Model or trim (comma-separated supported) |
| `q` | `string` | Free-text search across make, model, trim, year, and fuel |
| `country` | `string` | ISO-2 country code(s) (e.g. `"DE,AT,CH"`) or `"EU"` / `"NORDICS"` |
| `city` | `string` | Seller city prefix match (e.g. `"Munich"`, `"Tokyo"`) |
| `source` | `string` | Exact portal identifier (e.g. `"mobile.de"`, `"autoscout"`, `"autotrader_uk"`, `"cars_com"`) |
| `seller_type` | `string` | `"dealer"` or `"private"` (GDPR-masked private seller names) |
| `accident_free` | `boolean \| string` | `true` / `"1"` for accident-free listings, `false` / `"0"` otherwise |
| `min_price`, `max_price` | `number` | Price range in EUR |
| `min_year`, `max_year` | `number` | First registration year range (`1990+`) |
| `min_km`, `max_km` | `number` | Odometer range in kilometers (`min_mileage` / `max_mileage` aliases also accepted) |
| `fuel` | `string` | `"Petrol"`, `"Diesel"`, `"Electric"`, `"Hybrid"`, `"Plug-in Hybrid"`, `"LPG"`, `"CNG"` |
| `transmission` | `string` | `"Automatic"` or `"Manual"` |
| `body_type` | `string` | `"SUV"`, `"Sedan"`, `"Wagon"`, `"Coupe"`, `"Hatchback"`, `"Van"`, `"Cabriolet"`, `"Pickup"` |
| `color` | `string` | Exterior color (`"Black"`, `"White"`, `"Grey"`, `"Silver"`, `"Blue"`, etc.) |
| `drivetrain` | `string` | `"AWD"`, `"FWD"`, `"RWD"`, `"2WD"` |
| `seats`, `min_seats` | `number` | Exact or minimum seat count (`1`–`20`) |
| `min_power_hp`, `max_power_hp` | `number` | Engine power range in HP |
| `min_battery_kwh` | `number` | Minimum EV/PHEV battery capacity in kWh (e.g. `60`, `77.0`) |
| `max_co2` | `number` | Maximum CO2 emissions in g/km |
| `currency` | `string` | Native currency filter (`EUR`, `GBP`, `USD`, `CAD`, `JPY`, `CHF`, `PLN`, `SEK`, `NOK`, `DKK`, `CZK`) |
| `options` | `string` | Equipment keyword filter (e.g. `"panorama"`, `"hud"`) |
| `badges` | `string` | Comma-separated trim strings |
| `discount` | `number` | Set to `1` for below-market / discounted listings only |
| `age` | `string` | `"new"` (1d), `"week"` (7d), `"month"` (30d), `"1to3"`, `"3plus"`, `"6plus"` |
| `sort` | `string` | `"newest"`, `"oldest"`, `"price_asc"`, `"price_desc"`, `"mileage_asc"`, `"mileage_desc"`, `"year_desc"`, `"year_asc"`, `"discount"` |
| `page` | `number` | 1-based page number (`(page - 1) * limit < 2400`) |
| `limit` | `number` | Results per page (`1`–`60`, default `20`) |

### `client.iterSearch(options?)`

Async generator that streams `CarSummary` records across pages while respecting `offset < 2400`:

```ts
for await (const car of client.iterSearch({
  region: "nordics",
  fuel: "Electric",
  min_battery_kwh: 70,
  limit: 60,
  maxPages: 5,
})) {
  console.log(car.id, car.seller_country, car.price_eur, car.sources);
}
```

### Other Methods

- `client.getCar(carId)` — `GET /v1/cars/{car_id}` returning `CarDetail` (`power_kw`, `doors`, `images[]`, `equipment[]`, `sources[]`, `source_urls{}`).
- `client.markets()` — `GET /v1/markets` returning all 21 live countries, active vehicle counts, currencies, and portals.
- `client.usage()` — `GET /v1/usage` returning current plan, requests used, remaining quota, and percentage used.
- `client.health()` — `GET /api/v1/health` returning cluster health and active vehicle totals.
- `client.stats()` — `GET /api/v1/stats` returning live indexed/verified counts and country list.

---

## Hosted MCP Server for AI Agents

AutoMarketAPI also provides a hosted Model Context Protocol (MCP) endpoint for Claude, Cursor, Windsurf, and custom agent workflows at:

```text
https://api.automarketapi.com/mcp
```

See [AutoMarketApi/automarketapi-mcp](https://github.com/AutoMarketApi/automarketapi-mcp) for Claude Desktop, Cursor, and stdio bridge setup instructions.

---

## Testing

Run the built-in Node.js test suite (zero dependencies):

```bash
npm test
```

---

## License

MIT © [AutoMarketAPI](https://automarketapi.com) — Questions? Contact [support@automarketapi.com](mailto:support@automarketapi.com).
