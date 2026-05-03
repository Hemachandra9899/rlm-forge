import { defineConfig, env } from "prisma/config";
import { config } from "dotenv";

// Load .env from repo root
config({ path: "../../.env" });

export default defineConfig({
  schema: "./prisma/schema.prisma",
  datasource: {
    // The CLI uses this exclusively for migrations and db push.
    // Point it directly to your unpooled Supabase URL (Port 5432).
    url: env("DIRECT_URL"), 
  },
});