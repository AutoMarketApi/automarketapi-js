/**
 * Cross-border EV market comparison example using AutoMarketAPI Node.js SDK.
 *
 * Compares battery electric vehicles (>= 60 kWh) across Germany, the Netherlands,
 * and Norway with native currency preservation and cross-portal deduplication.
 *
 * Run directly with Node 18+:
 *   AUTOMARKET_API_KEY="ama_live_YOUR_API_KEY" node examples/ev_comparison.mjs
 */

import { AutoMarketClient } from "../dist/index.mjs";

async function main() {
  const client = new AutoMarketClient({
    apiKey: process.env.AUTOMARKET_API_KEY,
    authHeader: "bearer",
  });

  const countries = ["DE", "NL", "NO"];

  for (const country of countries) {
    const res = await client.search({
      country,
      make: "Tesla",
      model: "Model Y",
      fuel: "Electric",
      min_battery_kwh: 60,
      min_year: 2022,
      max_km: 80000,
      sort: "price_asc",
      limit: 10,
    });

    const prices = res.cars.map((c) => c.price_eur).filter((p) => typeof p === "number");
    const avgEur = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;

    console.log(`\n=== ${country} (${res.total_found.toLocaleString()} matching EVs) ===`);
    console.log(`Average top-10 price: EUR ${avgEur.toLocaleString()}`);

    for (const car of res.cars.slice(0, 3)) {
      const nativePrice =
        car.price_original && car.currency ? ` (${car.currency} ${car.price_original.toLocaleString()})` : "";
      const battery = car.battery_capacity_kwh ? `${car.battery_capacity_kwh} kWh` : "N/A";
      const charge = car.charging_capacity_kw ? `${car.charging_capacity_kw} kW` : "N/A";
      console.log(
        `  - ${car.reg_year} ${car.make} ${car.model} | EUR ${car.price_eur.toLocaleString()}${nativePrice} | ${car.mileage_km ?? "?"} km | Battery: ${battery} | Charge: ${charge} | Sources: ${(car.sources ?? [car.source_site]).join(", ")}`,
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
