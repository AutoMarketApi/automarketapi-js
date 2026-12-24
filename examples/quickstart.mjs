import { AutoMarketClient } from "../dist/index.mjs";

const apiKey = process.env.AUTOMARKET_API_KEY;
if (!apiKey) {
  console.error("Set AUTOMARKET_API_KEY first (get a free 7-day trial at https://automarketapi.com).");
  process.exit(1);
}

const client = new AutoMarketClient({ apiKey });

const res = await client.searchGermany({
  make: "BMW",
  model: "320",
  min_year: 2020,
  max_price: 35000,
  limit: 5,
});

console.log(`Found ${res.total_found} active BMW 320 listings in Germany (latency: ${res.latency_ms} ms)`);
for (const car of res.cars) {
  console.log(`  - ${car.reg_year} ${car.make} ${car.model} | EUR ${car.price_eur} | ${car.mileage_km} km | ${car.seller_city}`);
}

if (res.cars.length > 0) {
  const detail = await client.getCar(res.cars[0].id);
  console.log(`\nDetail for ${detail.id}: ${detail.images?.length ?? 0} images, ${detail.equipment?.length ?? 0} equipment items, sources=${JSON.stringify(detail.sources)}`);
}

const usage = await client.usage();
console.log(`\nQuota usage: ${usage.requests_used}/${usage.requests_limit} (${usage.percentage_used})`);
