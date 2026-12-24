/**
 * Quickstart example for AutoMarketAPI TypeScript / Node.js SDK.
 *
 * Run directly with Node 18+ (no build step required):
 *   AUTOMARKET_API_KEY="ama_live_YOUR_API_KEY" node examples/quickstart.mjs
 */

import { AutoMarketClient, AuthenticationError } from "../dist/index.mjs";

async function main() {
  let client;
  try {
    // Reads AUTOMARKET_API_KEY from environment by default
    client = new AutoMarketClient();
  } catch (err) {
    if (err instanceof AuthenticationError) {
      console.error("Missing API key. Set AUTOMARKET_API_KEY or pass { apiKey }.");
      console.error("Inspecting public /v1/markets endpoint instead...\n");
      const publicClient = new AutoMarketClient({ apiKey: "ama_live_YOUR_API_KEY" });
      const markets = await publicClient.markets();
      console.log(`Live markets: ${markets.countries_count} countries, ${markets.total_active_vehicles.toLocaleString()} active vehicles`);
      for (const m of markets.markets.slice(0, 5)) {
        console.log(`  - ${m.country_code} (${m.country_name}): ${m.active_vehicles.toLocaleString()} vehicles | ${m.currency} | portals: ${m.portals.join(", ")}`);
      }
      return;
    }
    throw err;
  }

  // 1. Search German listings for 2021+ BMW 320d under EUR 35,000
  const results = await client.searchGermany({
    make: "BMW",
    model: "320d",
    min_year: 2021,
    max_price: 35000,
    accident_free: true,
    sort: "price_asc",
    limit: 5,
  });

  console.log(`Found ${results.total_found.toLocaleString()} active listings (latency: ${results.latency_ms} ms)`);
  for (const car of results.cars) {
    const portals = car.sources?.join(", ") || car.source_site;
    console.log(
      `  [${car.id}] ${car.reg_year} ${car.make} ${car.model} — EUR ${car.price_eur.toLocaleString()} | ${car.mileage_km ?? "?"} km | portals: ${portals}`,
    );
  }

  // 2. Fetch full details + cross-portal deduplication map for the top match
  if (results.cars.length > 0) {
    const detail = await client.getCar(results.cars[0].id);
    console.log("\nTop vehicle detail:");
    console.log(`  Power: ${detail.power_hp ?? "?"} HP (${detail.power_kw ?? "?"} kW)`);
    console.log(`  Gallery photos: ${detail.images.length}`);
    console.log(`  Equipment tags: ${detail.equipment.slice(0, 8).join(", ")}`);
    console.log(`  Cross-portal URLs:`, detail.source_urls);
  }

  // 3. Check monthly API quota usage
  const usage = await client.usage();
  console.log(`\nQuota usage: ${usage.requests_used}/${usage.requests_limit} (${usage.percentage_used})`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
