import { migrate } from "drizzle-orm/bun-sql/migrator";
import { createDb } from "./index";

const db = createDb(process.env.DATABASE_URL ?? "");
await migrate(db, { migrationsFolder: "./drizzle" });
console.log("migrations applied");
process.exit(0);
