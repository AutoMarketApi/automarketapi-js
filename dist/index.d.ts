export declare const DEFAULT_BASE_URL = "https://api.automarketapi.com";
export declare const MCP_ENDPOINT = "https://api.automarketapi.com/mcp";
export declare const SDK_VERSION = "1.0.0";
export declare const MAX_LIMIT = 60;
export declare const MAX_OFFSET = 2400;
export declare const DEFAULT_TIMEOUT_MS = 30000;

export declare const SUPPORTED_COUNTRIES: readonly [
  "DE", "AT", "CH", "NL", "BE", "IT", "ES", "FR", "GB", "US",
  "CA", "JP", "PL", "SE", "FI", "NO", "DK", "CZ", "SK", "PT", "RO"
];

export declare const SUPPORTED_CURRENCIES: readonly [
  "EUR", "GBP", "USD", "CAD", "JPY", "CHF", "PLN", "SEK", "NOK", "DKK", "CZK"
];

export declare const REGIONAL_ROUTES: {
  readonly europe: "/v1/europe/search";
  readonly germany: "/v1/germany/search";
  readonly mobilede: "/v1/mobilede/search";
  readonly uk: "/v1/uk/search";
  readonly us: "/v1/us/search";
  readonly canada: "/v1/canada/search";
  readonly japan: "/v1/japan/search";
  readonly nordics: "/v1/nordics/search";
  readonly poland: "/v1/poland/search";
  readonly swiss: "/v1/swiss/search";
  readonly czechia: "/v1/czechia/search";
  readonly slovakia: "/v1/slovakia/search";
  readonly portugal: "/v1/portugal/search";
  readonly romania: "/v1/romania/search";
  readonly spain: "/v1/spain/search";
  readonly italy: "/v1/italy/search";
  readonly france: "/v1/france/search";
  readonly netherlands: "/v1/netherlands/search";
};

export declare const VALID_SORT_VALUES: readonly [
  "newest", "published", "fetched", "oldest", "stale",
  "price_asc", "cheapest", "price_desc", "expensive",
  "mileage_asc", "mileage_desc", "year_desc", "year_asc", "discount"
];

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
  min_mileage?: number;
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
  apiKey?: string;
  baseUrl?: string;
  timeoutMs?: number;
  authHeader?: AuthHeaderMode;
  userAgent?: string;
  fetch?: typeof globalThis.fetch;
}

export declare class AutoMarketError extends Error {
  readonly statusCode: number | null;
  readonly payload: unknown;
  constructor(message: string, statusCode?: number | null, payload?: unknown);
}

export declare class AuthenticationError extends AutoMarketError {
  constructor(message: string, statusCode?: number | null, payload?: unknown);
}

export declare class RateLimitError extends AutoMarketError {
  readonly retryAfter: number | null;
  constructor(message: string, statusCode?: number | null, payload?: unknown, retryAfter?: number | null);
}

export declare class NotFoundError extends AutoMarketError {
  constructor(message: string, statusCode?: number | null, payload?: unknown);
}

export declare class ValidationError extends AutoMarketError {
  constructor(message: string, statusCode?: number | null, payload?: unknown);
}

export declare class APIError extends AutoMarketError {
  constructor(message: string, statusCode?: number | null, payload?: unknown);
}

export declare class AutoMarketClient {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly timeoutMs: number;
  readonly authHeader: AuthHeaderMode;
  readonly userAgent: string;
  constructor(options?: AutoMarketClientOptions);
  search(options?: RegionalSearchOptions): Promise<SearchResponse>;
  iterSearch(options?: IterSearchOptions): AsyncGenerator<CarSummary, void, undefined>;
  getCar(carId: string): Promise<CarDetail>;
  markets(): Promise<MarketsResponse>;
  usage(): Promise<UsageResponse>;
  health(): Promise<HealthResponse>;
  stats(): Promise<StatsResponse>;
  searchRegion(region: RegionName, params?: SearchParams): Promise<SearchResponse>;
  searchEurope(params?: SearchParams): Promise<SearchResponse>;
  searchGermany(params?: SearchParams): Promise<SearchResponse>;
  searchMobilede(params?: SearchParams): Promise<SearchResponse>;
  searchUk(params?: SearchParams): Promise<SearchResponse>;
  searchUs(params?: SearchParams): Promise<SearchResponse>;
  searchCanada(params?: SearchParams): Promise<SearchResponse>;
  searchJapan(params?: SearchParams): Promise<SearchResponse>;
  searchNordics(params?: SearchParams): Promise<SearchResponse>;
  searchPoland(params?: SearchParams): Promise<SearchResponse>;
  searchSwiss(params?: SearchParams): Promise<SearchResponse>;
  searchCzechia(params?: SearchParams): Promise<SearchResponse>;
  searchSlovakia(params?: SearchParams): Promise<SearchResponse>;
  searchPortugal(params?: SearchParams): Promise<SearchResponse>;
  searchRomania(params?: SearchParams): Promise<SearchResponse>;
  searchSpain(params?: SearchParams): Promise<SearchResponse>;
  searchItaly(params?: SearchParams): Promise<SearchResponse>;
  searchFrance(params?: SearchParams): Promise<SearchResponse>;
  searchNetherlands(params?: SearchParams): Promise<SearchResponse>;
}

export default AutoMarketClient;
