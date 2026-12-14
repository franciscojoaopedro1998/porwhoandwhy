import { DISCOVERY_CATEGORIES } from "@pww/shared";
import { createDb } from "./index";
import { categories, counters, members } from "./tables";

// Dados de desenvolvimento. Idempotente.
const db = createDb(process.env.DATABASE_URL ?? "");

// Categorias activas no arranque (piloto): as restantes ficam desligadas até serem necessárias.
const ACTIVE = new Set([
  "business_opportunities",
  "suppliers_producers",
  "mapping_inventory",
  "tourism_hospitality",
  "problems_needs",
]);

await db
  .insert(categories)
  .values(DISCOVERY_CATEGORIES.map((slug, i) => ({ slug, active: ACTIVE.has(slug), sortOrder: i })))
  .onConflictDoNothing();

await db.insert(counters).values({ key: "member:ANG", value: 1 }).onConflictDoNothing();
await db
  .insert(members)
  .values({
    ref: "PWW-ANG-000001",
    slug: "demo-explorer",
    fullName: "Membro de demonstração",
    publicName: "Demo Explorer",
    role: "explorer",
    status: "active",
  })
  .onConflictDoNothing();

console.log("seed applied");
process.exit(0);
