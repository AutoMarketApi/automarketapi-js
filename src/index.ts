/**
 * Official zero-dependency TypeScript / Node.js SDK for AutoMarketAPI.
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

export const SUPPORTED_COUNTRIES = [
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
] as const;

export const SUPPORTED_CURRENCIES = [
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
] as const;

export const REGIONAL_ROUTES = {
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
} as const;

export const VALID_SORT_VALUES = [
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
] as const;

export type CountryCode = (typeof SUPPORTED_COUNTRIES)[number] | "EU" | "NORDICS" | (string & {});
export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number] | (string & {});
export type RegionName = keyof typeof REGIONAL_ROUTES;
export type SortOrder = (typeof VALID_SORT_VALUES)[number] | (string & {});
export type AuthHeaderMode = "x-api-key" | "bearer";

export type FuelType =
  | "Petrol"
  | "Diesel"
  | "Electric"
  | "Hybrid"
  | "Plug-in Hybrid"
  | "LPG"
  | "CNG"
  | (string & {});

export type TransmissionType = "Automatic" | "Manual" | (string & {});

export type BodyType =
  | "SUV"
  | "Sedan"
  | "Wagon"
  | "Coupe"
  | "Hatchback"
  | "Van"
  | "Cabriolet"
  | "Pickup"
  | (string & {});

export type DrivetrainType = "AWD" | "FWD" | "RWD" | "2WD" | (string & {});
export type SellerType = "dealer" | "private" | (string & {});
export type ListingAge = "new" | "week" | "month" | "1to3" | "3plus" | "6plus" | (string & {});

export interface CarSummary {
  id: string;
  source_site: string;
  seller_country: string;
  seller_city: string | null;
  seller_zip: string | null;
  seller_name: string | null;
  seller_type: string | null;
  make: string;
  model: string;
  model_group: string | null;
  version: string | null;
  price_eur: number;
  price_original: number | null;
  currency: string | null;
  previous_price_eur: number | null;
  price_evaluation: number | null;
  mileage_km: number | null;
  reg_year: number;
  reg_month: number | null;
  first_registration: string | null;
  fuel_raw: string | null;
  transmission_raw: string | null;
  body_type_raw: string | null;
  color_raw: string | null;
  drive_type: string | null;
  seats: number | null;
  power_hp: number | null;
  co2_g_km: number | null;
  co2_standard: string | null;
  vat_deductible: number | null;
  previous_owners: number | null;
  hsn_tsn: string | null;
  main_image: string | null;
  images_count: number | null;
  battery_capacity_kwh: number | null;
  charging_capacity_kw: number | null;
  first_seen_at: string | null;
  last_verified_at: string | null;
  accident_free: number | null;
  url: string | null;
  sources: string[] | null;
  source_urls: Record<string, string> | null;
}

export interface CarDetail extends CarSummary {
  power_kw: number | null;
  doors: number | null;
  images: string[];
  equipment: string[];
  status: string | null;
  sold_at: string | null;
  description: string | null;
}

export interface SearchParams {
  make?: string;
  model?: string;
  q?: string;
  country?: CountryCode;
  city?: string;
  source?: string;
  seller_type?: SellerType;
  accident_free?: boolean | "true" | "false" | "1" | "0";
  min_price?: number;
  max_price?: number;
  min_year?: number;
  max_year?: number;
  min_km?: number;
  max_km?: number;
  /** Convenience alias for `min_km` */
  min_mileage?: number;
  /** Convenience alias for `max_km` */
  max_mileage?: number;
  fuel?: FuelType;
  transmission?: TransmissionType;
  body_type?: BodyType;
  color?: string;
  drivetrain?: DrivetrainType;
  seats?: number;
  min_seats?: number;
  min_power_hp?: number;
  max_power_hp?: number;
  min_battery_kwh?: number;
  max_co2?: number;
  currency?: CurrencyCode;
  options?: string;
  badges?: string;
  discount?: 1 | number;
  age?: ListingAge;
  sort?: SortOrder;
  page?: number;
  limit?: number;
  [extraParam: string]: string | number | boolean | undefined;
}

export interface RegionalSearchOptions extends SearchParams {
  region?: RegionName;
}

export interface IterSearchOptions extends RegionalSearchOptions {
  maxPages?: number;
}

export interface SearchResponse {
  total_found: number;
  total_exact: boolean;
  has_more: boolean;
  page: number;
  total_pages: number;
  limit: number;
  cars: CarSummary[];
  latency_ms: number;
  count_ms: number | null;
  cached: boolean;
  path: string | null;
}

export interface MarketInfo {
  country_code: string;
  country_name: string;
  currency: string;
  active_vehicles: number;
  portals: string[];
}

export interface MarketsResponse {
  total_active_vehicles: number;
  countries_count: number;
  markets: MarketInfo[];
  updated_at: string;
}

export interface UsageResponse {
  status: string;
  email: string;
  plan: string;
  requests_used: number;
  requests_limit: number;
  requests_remaining: number;
  percentage_used: string;
}

export interface HealthResponse {
  status: string;
  service: string;
  active_cars: number;
  total_cars: number;
  latency_ms: number;
  clusters: Record<string, string>;
}

export interface StatsResponse {
  total_indexed_vehicles: number;
  active_verified_vehicles: number;
  supported_countries: string[];
  timestamp: string;
}

export interface AutoMarketClientOptions {
  /** API key; falls back to `process.env.AUTOMARKET_API_KEY` when omitted. */
  apiKey?: string;
  /** Base API URL (default: `https://api.automarketapi.com`). */
  baseUrl?: string;
  /** Request timeout in milliseconds (default: `30000`). */
  timeoutMs?: number;
  /** Auth header format: `'x-api-key'` (default) or `'bearer'`. */
  authHeader?: AuthHeaderMode;
  /** Custom User-Agent header. */
  userAgent?: string;
  /** Optional custom `fetch` implementation. */
  fetch?: typeof globalThis.fetch;
}

export class AutoMarketError extends Error {
  readonly statusCode: number | null;
  readonly payload: unknown;

  constructor(message: string, statusCode: number | null = null, payload: unknown = null) {
    super(statusCode !== null ? `[${statusCode}] ${message}` : message);
    this.name = "AutoMarketError";
    this.statusCode = statusCode;
    this.payload = payload;
  }
}

export class AuthenticationError extends AutoMarketError {
  constructor(message: string, statusCode: number | null = 401, payload: unknown = null) {
    super(message, statusCode, payload);
    this.name = "AuthenticationError";
  }
}

export class RateLimitError extends AutoMarketError {
  readonly retryAfter: number | null;

  constructor(
    message: string,
    statusCode: number | null = 429,
    payload: unknown = null,
    retryAfter: number | null = null,
  ) {
    super(message, statusCode, payload);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
}

export class NotFoundError extends AutoMarketError {
  constructor(message: string, statusCode: number | null = 404, payload: unknown = null) {
    super(message, statusCode, payload);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AutoMarketError {
  constructor(message: string, statusCode: number | null = 422, payload: unknown = null) {
    super(message, statusCode, payload);
    this.name = "ValidationError";
  }
}

export class APIError extends AutoMarketError {
  constructor(message: string, statusCode: number | null = null, payload: unknown = null) {
    super(message, statusCode, payload);
    this.name = "APIError";
  }
}

function readEnvApiKey(): string {
  if (typeof process !== "undefined" && process.env && typeof process.env.AUTOMARKET_API_KEY === "string") {
    return process.env.AUTOMARKET_API_KEY.trim();
  }
  return "";
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["detail", "message", "error", "msg"]) {
      const value = record[key];
      if (typeof value === "string" && value.trim()) {
        return value.trim();
      }
      if (Array.isArray(value) && value.length > 0) {
        return value
          .map((item) => (typeof item === "object" && item !== null && "msg" in item ? String((item as { msg: unknown }).msg) : String(item)))
          .join("; ");
      }
    }
  }
  if (typeof payload === "string" && payload.trim()) {
    return payload.trim();
  }
  return fallback;
}

function normalizeSearchParams(params: SearchParams): Record<string, string> {
  const normalized: Record<string, string> = {};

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

function validatePagination(params: SearchParams): void {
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

  if (sort !== undefined && !(VALID_SORT_VALUES as readonly string[]).includes(sort)) {
    throw new ValidationError(
      `Invalid sort '${sort}'. Allowed values: ${VALID_SORT_VALUES.join(", ")}.`,
      null,
    );
  }
}

export class AutoMarketClient {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly timeoutMs: number;
  readonly authHeader: AuthHeaderMode;
  readonly userAgent: string;
  private readonly fetchImpl: typeof globalThis.fetch;

  constructor(options: AutoMarketClientOptions = {}) {
    const resolvedKey = (options.apiKey ?? readEnvApiKey()).trim();
    if (!resolvedKey) {
      throw new AuthenticationError(
        "API key is required. Pass { apiKey } or set AUTOMARKET_API_KEY.",
        null,
      );
    }

    const authMode = (options.authHeader ?? "x-api-key").toLowerCase() as AuthHeaderMode;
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
    this.fetchImpl = fetchFn;
  }

  private buildHeaders(includeAuth = true): Record<string, string> {
    const headers: Record<string, string> = {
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

  private async request<T>(
    path: string,
    query?: Record<string, string>,
    includeAuth = true,
  ): Promise<T> {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${normalizedPath}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        url.searchParams.set(k, v);
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await this.fetchImpl(url.toString(), {
        method: "GET",
        headers: this.buildHeaders(includeAuth),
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
    let payload: unknown = null;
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

    return (payload ?? {}) as T;
  }

  /**
   * Search active verified vehicle listings globally or on a specific regional endpoint.
   */
  async search(options: RegionalSearchOptions = {}): Promise<SearchResponse> {
    const { region, ...searchParams } = options;
    validatePagination(searchParams);

    let path = "/v1/cars/search";
    if (region !== undefined) {
      const normalized = region.toLowerCase() as RegionName;
      const route = REGIONAL_ROUTES[normalized];
      if (!route) {
        throw new ValidationError(
          `Unsupported region '${String(region)}'. Available regions: ${Object.keys(REGIONAL_ROUTES).join(", ")}.`,
          null,
        );
      }
      path = route;
    }

    return this.request<SearchResponse>(path, normalizeSearchParams(searchParams));
  }

  /**
   * Iterate over matching vehicle summaries across multiple pages while enforcing `offset < 2400`.
   */
  async *iterSearch(options: IterSearchOptions = {}): AsyncGenerator<CarSummary, void, undefined> {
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
  async getCar(carId: string): Promise<CarDetail> {
    const trimmed = carId.trim();
    if (!trimmed) {
      throw new ValidationError("carId must be a non-empty string.", null);
    }
    return this.request<CarDetail>(`/v1/cars/${encodeURIComponent(trimmed)}`);
  }

  /** List all 21 supported country markets, active counts, currencies, and portals. */
  async markets(): Promise<MarketsResponse> {
    return this.request<MarketsResponse>("/v1/markets", undefined, false);
  }

  /** Fetch current plan status and monthly request quota usage. */
  async usage(): Promise<UsageResponse> {
    return this.request<UsageResponse>("/v1/usage");
  }

  /** Fetch gateway operational health and cluster status. */
  async health(): Promise<HealthResponse> {
    return this.request<HealthResponse>("/api/v1/health", undefined, false);
  }

  /** Fetch live active and indexed vehicle statistics across supported countries. */
  async stats(): Promise<StatsResponse> {
    return this.request<StatsResponse>("/api/v1/stats", undefined, false);
  }

  /** Search a named regional route (e.g. `'germany'`, `'nordics'`, `'us'`). */
  searchRegion(region: RegionName, params: SearchParams = {}): Promise<SearchResponse> {
    return this.search({ ...params, region });
  }

  searchEurope(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("europe", params);
  }

  searchGermany(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("germany", params);
  }

  searchMobilede(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("mobilede", params);
  }

  searchUk(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("uk", params);
  }

  searchUs(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("us", params);
  }

  searchCanada(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("canada", params);
  }

  searchJapan(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("japan", params);
  }

  searchNordics(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("nordics", params);
  }

  searchPoland(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("poland", params);
  }

  searchSwiss(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("swiss", params);
  }

  searchCzechia(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("czechia", params);
  }

  searchSlovakia(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("slovakia", params);
  }

  searchPortugal(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("portugal", params);
  }

  searchRomania(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("romania", params);
  }

  searchSpain(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("spain", params);
  }

  searchItaly(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("italy", params);
  }

  searchFrance(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("france", params);
  }

  searchNetherlands(params: SearchParams = {}): Promise<SearchResponse> {
    return this.searchRegion("netherlands", params);
  }
}

export default AutoMarketClient;
