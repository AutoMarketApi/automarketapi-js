import { AutoMarketClient } from "../dist/index.mjs";

const apiKey = process.env.AUTOMARKET_API_KEY;
if (!apiKey) {
  console.error("Set AUTOMARKET_API_KEY first.");
  process.exit(1);
}

const client = new AutoMarketClient({ apiKey });

for (const country of ["DE", "NL", "NO"]) {
  const res = await client.search({
    country,
    make: "Tesla",
    model: "Model Y",
    fuel: "Electric",
    min_year: 2022,
    sort: "price_asc",
    limit: 10,
  });

  const prices = res.cars.map((c) => c.price_eur).filter((p) => typeof p === "number" && p > 0);
  const avg = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;

  console.log(`\n=== ${country} (${res.total_found} matching EVs) ===`);
  console.log(`Average top-${prices.length} price: EUR ${avg.toLocaleString("en-US")}`);
  for (const car of res.cars.slice(0, 3)) {
    const srcs = (car.sources || [car.source_site]).join(", ");
    console.log(`  - ${car.reg_year} ${car.make} ${car.model} | EUR ${car.price_eur} (${car.currency} ${car.price_original}) | ${car.mileage_km} km | Sources: ${srcs}`);
  }
}
