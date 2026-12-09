// Configuración de drizzle-kit (generar y aplicar migraciones). Plan VS-001 §3 P-5.
import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// En el portátil, DATABASE_URL (rama dev de Neon) viene de .env.local.
// En la CI y en Vercel llega como variable de entorno.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
