import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  APIError,
  AuthenticationError,
  AutoMarketClient,
  MAX_LIMIT,
  MAX_OFFSET,
  MCP_ENDPOINT,
  NotFoundError,
  RateLimitError,
  SUPPORTED_COUNTRIES,
  SUPPORTED_CURRENCIES,
  ValidationError,
} from "../dist/index.mjs";

function makeMockFetch(status, body, headers = {}) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    return {
      ok: status >= 200 && status < 300,
      status,
      statusText: status === 200 ? "OK" : "Error",
      headers: new Headers(headers),
      text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
    };
  };
  return { fn, calls };
}

describe("AutoMarketClient configuration & authentication", () => {
  it("exposes contract constants accurately", () => {
    assert.equal(SUPPORTED_COUNTRIES.length, 21);
    assert.equal(SUPPORTED_CURRENCIES.length, 11);
    assert.equal(MAX_LIMIT, 60);
    assert.equal(MAX_OFFSET, 2400);
    assert.equal(MCP_ENDPOINT, "https://api.automarketapi.com/mcp");
  });

  it("throws AuthenticationError when API key is missing", () => {
    const prev = process.env.AUTOMARKET_API_KEY;
    delete process.env.AUTOMARKET_API_KEY;
    try {
      assert.throws(() => new AutoMarketClient(), AuthenticationError);
    } finally {
      if (prev !== undefined) process.env.AUTOMARKET_API_KEY = prev;
    }
  });

  it("reads AUTOMARKET_API_KEY from environment", () => {
    const prev = process.env.AUTOMARKET_API_KEY;
    process.env.AUTOMARKET_API_KEY = "ama_live_YOUR_API_KEY";
    try {
      const client = new AutoMarketClient();
      assert.equal(client.apiKey, "ama_live_YOUR_API_KEY");
    } finally {
      if (prev === undefined) delete process.env.AUTOMARKET_API_KEY;
      else process.env.AUTOMARKET_API_KEY = prev;
    }
  });

  it("sends X-API-Key header by default", async () => {
    const { fn, calls } = makeMockFetch(200, { total_found: 0, total_exact: true, has_more: false, page: 1, total_pages: 0, limit: 20, cars: [], latency_ms: 1.2, count_ms: 0, cached: false, path: "pg" });
    const client = new AutoMarketClient({ apiKey: "ama_live_YOUR_API_KEY", fetch: fn });
    await client.search({ make: "BMW" });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].init.headers["X-API-Key"], "ama_live_YOUR_API_KEY");
    assert.equal(calls[0].init.headers.Authorization, undefined);
  });

  it("sends Authorization: Bearer header when configured", async () => {
    const { fn, calls } = makeMockFetch(200, { total_found: 0, total_exact: true, has_more: false, page: 1, total_pages: 0, limit: 20, cars: [], latency_ms: 1.2, count_ms: 0, cached: false, path: "pg" });
    const client = new AutoMarketClient({ apiKey: "ama_live_YOUR_API_KEY", authHeader: "bearer", fetch: fn });
    await client.search({ make: "Audi" });
    assert.equal(calls[0].init.headers.Authorization, "Bearer ama_live_YOUR_API_KEY");
    assert.equal(calls[0].init.headers["X-API-Key"], undefined);
  });

  it("rejects invalid authHeader or non-positive timeoutMs", () => {
    assert.throws(() => new AutoMarketClient({ apiKey: "k", authHeader: "basic" }), ValidationError);
    assert.throws(() => new AutoMarketClient({ apiKey: "k", timeoutMs: 0 }), ValidationError);
  });
});

describe("AutoMarketClient search, validation, and regional helpers", () => {
  it("validates limit (1-60) and offset (< 2400)", async () => {
    const { fn } = makeMockFetch(200, {});
    const client = new AutoMarketClient({ apiKey: "k", fetch: fn });

    await assert.rejects(() => client.search({ limit: 61 }), ValidationError);
    await assert.rejects(() => client.search({ limit: 0 }), ValidationError);
    await assert.rejects(() => client.search({ page: 41, limit: 60 }), ValidationError);
    await assert.rejects(() => client.search({ sort: "invalid_sort" }), ValidationError);
    await assert.rejects(() => client.searchRegion("mars"), ValidationError);
  });

  it("serializes query params including min_mileage/max_mileage aliases", async () => {
    const { fn, calls } = makeMockFetch(200, { total_found: 1, total_exact: true, has_more: false, page: 1, total_pages: 1, limit: 20, cars: [], latency_ms: 2.0, count_ms: 0, cached: false, path: "pg" });
    const client = new AutoMarketClient({ apiKey: "k", fetch: fn });

    await client.searchGermany({
      make: "Porsche",
      model: "911",
      min_mileage: 1000,
      max_mileage: 50000,
      accident_free: true,
      limit: 10,
    });

    const parsed = new URL(calls[0].url);
    assert.equal(parsed.pathname, "/v1/germany/search");
    assert.equal(parsed.searchParams.get("make"), "Porsche");
    assert.equal(parsed.searchParams.get("min_km"), "1000");
    assert.equal(parsed.searchParams.get("max_km"), "50000");
    assert.equal(parsed.searchParams.get("accident_free"), "true");
    assert.equal(parsed.searchParams.get("limit"), "10");
  });

  it("fetches vehicle details with sources[] and source_urls{}", async () => {
    const mockCar = {
      id: "mc_b969d0daa3c2",
      source_site: "mobile.de",
      seller_country: "DE",
      make: "BMW",
      model: "320d",
      price_eur: 29900,
      mileage_km: 42000,
      reg_year: 2022,
      sources: ["mobile.de", "autoscout"],
      source_urls: {
        "mobile.de": "https://suchen.mobile.de/fahrzeuge/details.html?id=1",
        autoscout: "https://www.autoscout24.de/offers/example",
      },
      power_kw: 140,
      doors: 4,
      images: ["https://example.com/1.jpg"],
      equipment: ["Navigation", "LED Headlights"],
      status: "active",
      sold_at: null,
      description: "Clean single-owner sedan",
    };

    const { fn, calls } = makeMockFetch(200, mockCar);
    const client = new AutoMarketClient({ apiKey: "k", fetch: fn });
    const car = await client.getCar("mc_b969d0daa3c2");

    assert.equal(new URL(calls[0].url).pathname, "/v1/cars/mc_b969d0daa3c2");
    assert.deepEqual(car.sources, ["mobile.de", "autoscout"]);
    assert.equal(car.power_kw, 140);
  });

  it("iterates across pages with iterSearch", async () => {
    let callIdx = 0;
    const pages = [
      { total_found: 3, total_exact: true, has_more: true, page: 1, total_pages: 2, limit: 2, cars: [{ id: "1" }, { id: "2" }], latency_ms: 1, count_ms: 0, cached: false, path: "pg" },
      { total_found: 3, total_exact: true, has_more: false, page: 2, total_pages: 2, limit: 2, cars: [{ id: "3" }], latency_ms: 1, count_ms: 0, cached: false, path: "pg" },
    ];
    const client = new AutoMarketClient({
      apiKey: "k",
      fetch: async () => ({
        ok: true,
        status: 200,
        statusText: "OK",
        headers: new Headers(),
        text: async () => JSON.stringify(pages[callIdx++]),
      }),
    });

    const ids = [];
    for await (const car of client.iterSearch({ make: "Tesla", limit: 2 })) {
      ids.push(car.id);
    }
    assert.deepEqual(ids, ["1", "2", "3"]);
  });

  it("maps HTTP error statuses to typed exceptions", async () => {
    const cases = [
      [401, AuthenticationError],
      [404, NotFoundError],
      [422, ValidationError],
      [429, RateLimitError],
      [500, APIError],
    ];

    for (const [status, ErrClass] of cases) {
      const { fn } = makeMockFetch(status, { detail: `Err ${status}` }, status === 429 ? { "Retry-After": "12" } : {});
      const client = new AutoMarketClient({ apiKey: "k", fetch: fn });
      await assert.rejects(() => client.usage(), (err) => {
        assert.ok(err instanceof ErrClass);
        assert.equal(err.statusCode, status);
        if (status === 429) assert.equal(err.retryAfter, 12);
        return true;
      });
    }
  });
});
