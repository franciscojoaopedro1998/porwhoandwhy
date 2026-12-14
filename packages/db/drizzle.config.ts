import { defineConfig } from "drizzle-kit";

// O drizzle-kit usa o driver `pg` para generate/studio. Em runtime a API usa `bun-sql` (ver src/index.ts).
export default defineConfig({
  dialect: "postgresql",
  schema: ["./src/schemas.ts", "./src/tables/index.ts"],
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
