/**
 * Official zero-dependency ES Module SDK for AutoMarketAPI (Node.js 18+).
 *
 * Query 8M+ live verified vehicle listings across 21 countries and 28 automotive
 * portals with normalized EUR and native multi-currency pricing, EV battery and
 * charging specs, and cross-portal deduplication (`sources[]` & `source_urls{}`).
 *
 * @see https://automarketapi.com/docs
 */

export const DEFAULT_BASE_URL = "https://api.automarketapi.com";
export const MCP_ENDPOINT = "https://api.automarketapi.com/mcp";
export const SDK_VERSION = "1.0.0";

export const MAX_LIMIT = 60;
export const MAX_OFFSET = 2400;
export const DEFAULT_TIMEOUT_MS = 30_000;

export const SUPPORTED_COUNTRIES = Object.freeze([
  "DE",
  "AT",
  "CH",
  "NL",
  "BE",
  "IT",
  "ES",
  "FR",
  "GB",
  "US",
  "CA",
  "JP",
  "PL",
  "SE",
  "FI",
  "NO",
  "DK",
  "CZ",
  "SK",
  "PT",
  "RO",
]);

export const SUPPORTED_CURRENCIES = Object.freeze([
  "EUR",
  "GBP",
  "USD",
  "CAD",
  "JPY",
  "CHF",
  "PLN",
  "SEK",
  "NOK",
  "DKK",
  "CZK",
]);

export const REGIONAL_ROUTES = Object.freeze({
  europe: "/v1/europe/search",
  germany: "/v1/germany/search",
  mobilede: "/v1/mobilede/search",
  uk: "/v1/uk/search",
  us: "/v1/us/search",
  canada: "/v1/canada/search",
  japan: "/v1/japan/search",
  nordics: "/v1/nordics/search",
  poland: "/v1/poland/search",
  swiss: "/v1/swiss/search",
  czechia: "/v1/czechia/search",
  slovakia: "/v1/slovakia/search",
  portugal: "/v1/portugal/search",
  romania: "/v1/romania/search",
  spain: "/v1/spain/search",
  italy: "/v1/italy/search",
  france: "/v1/france/search",
  netherlands: "/v1/netherlands/search",
});

export const VALID_SORT_VALUES = Object.freeze([
  "newest",
  "published",
  "fetched",
  "oldest",
  "stale",
  "price_asc",
  "cheapest",
  "price_desc",
  "expensive",
  "mileage_asc",
  "mileage_desc",
  "year_desc",
  "year_asc",
  "discount",
]);

export class AutoMarketError extends Error {
  constructor(message, statusCode = null, payload = null) {
    super(statusCode !== null ? `[${statusCode}] ${message}` : message);
    this.name = "AutoMarketError";
    this.statusCode = statusCode;
    this.payload = payload;
  }
}

export class AuthenticationError extends AutoMarketError {
  constructor(message, statusCode = 401, payload = null) {
    super(message, statusCode, payload);
    this.name = "AuthenticationError";
  }
}

export class RateLimitError extends AutoMarketError {
  constructor(message, statusCode = 429, payload = null, retryAfter = null) {
    super(message, statusCode, payload);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
}

export class NotFoundError extends AutoMarketError {
  constructor(message, statusCode = 404, payload = null) {
    super(message, statusCode, payload);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AutoMarketError {
  constructor(message, statusCode = 422, payload = null) {
    super(message, statusCode, payload);
    this.name = "ValidationError";
  }
}

export class APIError extends AutoMarketError {
  constructor(message, statusCode = null, payload = null) {
    super(message, statusCode, payload);
    this.name = "APIError";
  }
}

function readEnvApiKey() {
  if (typeof process !== "undefined" && process.env && typeof process.env.AUTOMARKET_API_KEY === "string") {
    return process.env.AUTOMARKET_API_KEY.trim();
  }
  return "";
}

function extractErrorMessage(payload, fallback) {
  if (payload && typeof payload === "object") {
    for (const key of ["detail", "message", "error", "msg"]) {
      const value = payload[key];
      if (typeof value === "string" && value.trim()) {
        return value.trim();
      }
      if (Array.isArray(value) && value.length > 0) {
        return value
          .map((item) => (typeof item === "object" && item !== null && "msg" in item ? String(item.msg) : String(item)))
          .join("; ");
      }
    }
  }
  if (typeof payload === "string" && payload.trim()) {
    return payload.trim();
  }
  return fallback;
}

function normalizeSearchParams(params) {
  const normalized = {};

  for (const [rawKey, rawVal] of Object.entries(params)) {
    if (rawVal === undefined || rawVal === null) {
      continue;
    }

    let key = rawKey;
    if (rawKey === "min_mileage" && params.min_km === undefined) {
      key = "min_km";
    } else if (rawKey === "max_mileage" && params.max_km === undefined) {
      key = "max_km";
    } else if (rawKey === "min_mileage" || rawKey === "max_mileage") {
      continue;
    }

    if (typeof rawVal === "boolean") {
      normalized[key] = rawVal ? "true" : "false";
    } else {
      normalized[key] = String(rawVal);
    }
  }

  return normalized;
}

function validatePagination(params) {
  const { page, limit, sort } = params;

  if (page !== undefined) {
    if (!Number.isInteger(page) || page < 1) {
      throw new ValidationError("page must be an integer >= 1.", null);
    }
  }

  if (limit !== undefined) {
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      throw new ValidationError(`limit must be an integer between 1 and ${MAX_LIMIT}.`, null);
    }
  }

  const effectivePage = page ?? 1;
  const effectiveLimit = limit ?? 20;
  if ((effectivePage - 1) * effectiveLimit >= MAX_OFFSET) {
    throw new ValidationError(
      `Pagination offset (page - 1) * limit must be strictly less than ${MAX_OFFSET}.`,
      null,
    );
  }

  if (sort !== undefined && !VALID_SORT_VALUES.includes(sort)) {
    throw new ValidationError(
      `Invalid sort '${sort}'. Allowed values: ${VALID_SORT_VALUES.join(", ")}.`,
      null,
    );
  }
}

export class AutoMarketClient {
  constructor(options = {}) {
    const resolvedKey = (options.apiKey ?? readEnvApiKey()).trim();
    if (!resolvedKey) {
      throw new AuthenticationError(
        "API key is required. Pass { apiKey } or set AUTOMARKET_API_KEY.",
        null,
      );
    }

    const authMode = String(options.authHeader ?? "x-api-key").toLowerCase();
    if (authMode !== "x-api-key" && authMode !== "bearer") {
      throw new ValidationError(
        `Invalid authHeader '${String(options.authHeader)}'. Expected 'x-api-key' or 'bearer'.`,
        null,
      );
    }

    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    if (typeof timeoutMs !== "number" || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
      throw new ValidationError("timeoutMs must be a positive number.", null);
    }

    const fetchFn = options.fetch ?? globalThis.fetch;
    if (typeof fetchFn !== "function") {
      throw new APIError("Global fetch is unavailable. Use Node.js 18+ or pass a custom fetch function.");
    }

    this.apiKey = resolvedKey;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.timeoutMs = timeoutMs;
    this.authHeader = authMode;
    this.userAgent = options.userAgent ?? `automarketapi-js/${SDK_VERSION}`;
    this._fetch = fetchFn;
  }

  _buildHeaders(includeAuth = true) {
    const headers = {
      Accept: "application/json",
      "User-Agent": this.userAgent,
    };
    if (includeAuth) {
      if (this.authHeader === "bearer") {
        headers.Authorization = `Bearer ${this.apiKey}`;
      } else {
        headers["X-API-Key"] = this.apiKey;
      }
    }
    return headers;
  }

  async _request(path, query, includeAuth = true) {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${normalizedPath}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        url.searchParams.set(k, v);
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let response;
    try {
      response = await this._fetch(url.toString(), {
        method: "GET",
        headers: this._buildHeaders(includeAuth),
        signal: controller.signal,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new APIError(`Request timed out after ${this.timeoutMs}ms`);
      }
      throw new APIError(
        `Network error communicating with AutoMarketAPI: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      clearTimeout(timer);
    }

    const rawText = await response.text();
    let payload = null;
    if (rawText) {
      try {
        payload = JSON.parse(rawText);
      } catch {
        payload = rawText;
      }
    }

    if (!response.ok) {
      const msg = extractErrorMessage(payload, response.statusText || `HTTP ${response.status}`);
      if (response.status === 401 || response.status === 403) {
        throw new AuthenticationError(msg, response.status, payload);
      }
      if (response.status === 404) {
        throw new NotFoundError(msg, response.status, payload);
      }
      if (response.status === 400 || response.status === 422) {
        throw new ValidationError(msg, response.status, payload);
      }
      if (response.status === 429) {
        const retryHeader = response.headers.get("Retry-After");
        const parsedRetry = retryHeader !== null ? Number(retryHeader) : NaN;
        const retryAfter = Number.isFinite(parsedRetry) ? parsedRetry : null;
        throw new RateLimitError(msg, response.status, payload, retryAfter);
      }
      throw new APIError(msg, response.status, payload);
    }

    if (typeof payload === "string") {
      throw new APIError("Invalid JSON response from server.", response.status, payload);
    }

    return payload ?? {};
  }

  /**
   * Search active verified vehicle listings globally or on a specific regional endpoint.
   */
  async search(options = {}) {
    const { region, ...searchParams } = options;
    validatePagination(searchParams);

    let path = "/v1/cars/search";
    if (region !== undefined) {
      const normalized = String(region).toLowerCase();
      const route = REGIONAL_ROUTES[normalized];
      if (!route) {
        throw new ValidationError(
          `Unsupported region '${String(region)}'. Available regions: ${Object.keys(REGIONAL_ROUTES).join(", ")}.`,
          null,
        );
      }
      path = route;
    }

    return this._request(path, normalizeSearchParams(searchParams));
  }

  /**
   * Iterate over matching vehicle summaries across multiple pages while enforcing `offset < 2400`.
   */
  async *iterSearch(options = {}) {
    const { maxPages, page: startPage = 1, limit = 20, ...rest } = options;
    let currentPage = startPage;
    let pagesFetched = 0;

    while (true) {
      if (maxPages !== undefined && pagesFetched >= maxPages) {
        break;
      }
      if ((currentPage - 1) * limit >= MAX_OFFSET) {
        break;
      }

      const result = await this.search({ ...rest, page: currentPage, limit });
      pagesFetched += 1;

      for (const car of result.cars) {
        yield car;
      }

      if (!result.has_more || result.cars.length === 0) {
        break;
      }
      currentPage += 1;
    }
  }

  /**
   * Fetch full vehicle details including `images[]`, `equipment[]`, `power_kw`,
   * `sources[]`, and `source_urls{}` by listing ID.
   */
  async getCar(carId) {
    const trimmed = typeof carId === "string" ? carId.trim() : "";
    if (!trimmed) {
      throw new ValidationError("carId must be a non-empty string.", null);
    }
    return this._request(`/v1/cars/${encodeURIComponent(trimmed)}`);
  }

  /** List all 21 supported country markets, active counts, currencies, and portals. */
  async markets() {
    return this._request("/v1/markets", undefined, false);
  }

  /** Fetch current plan status and monthly request quota usage. */
  async usage() {
    return this._request("/v1/usage");
  }

  /** Fetch gateway operational health and cluster status. */
  async health() {
    return this._request("/api/v1/health", undefined, false);
  }

  /** Fetch live active and indexed vehicle statistics across supported countries. */
  async stats() {
    return this._request("/api/v1/stats", undefined, false);
  }

  /** Search a named regional route (e.g. `'germany'`, `'nordics'`, `'us'`). */
  searchRegion(region, params = {}) {
    return this.search({ ...params, region });
  }

  searchEurope(params = {}) {
    return this.searchRegion("europe", params);
  }

  searchGermany(params = {}) {
    return this.searchRegion("germany", params);
  }

  searchMobilede(params = {}) {
    return this.searchRegion("mobilede", params);
  }

  searchUk(params = {}) {
    return this.searchRegion("uk", params);
  }

  searchUs(params = {}) {
    return this.searchRegion("us", params);
  }

  searchCanada(params = {}) {
    return this.searchRegion("canada", params);
  }

  searchJapan(params = {}) {
    return this.searchRegion("japan", params);
  }

  searchNordics(params = {}) {
    return this.searchRegion("nordics", params);
  }

  searchPoland(params = {}) {
    return this.searchRegion("poland", params);
  }

  searchSwiss(params = {}) {
    return this.searchRegion("swiss", params);
  }

  searchCzechia(params = {}) {
    return this.searchRegion("czechia", params);
  }

  searchSlovakia(params = {}) {
    return this.searchRegion("slovakia", params);
  }

  searchPortugal(params = {}) {
    return this.searchRegion("portugal", params);
  }

  searchRomania(params = {}) {
    return this.searchRegion("romania", params);
  }

  searchSpain(params = {}) {
    return this.searchRegion("spain", params);
  }

  searchItaly(params = {}) {
    return this.searchRegion("italy", params);
  }

  searchFrance(params = {}) {
    return this.searchRegion("france", params);
  }

  searchNetherlands(params = {}) {
    return this.searchRegion("netherlands", params);
  }
}

export default AutoMarketClient;
