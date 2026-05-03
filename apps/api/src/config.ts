import "dotenv/config";
import { z } from "zod";

const configSchema = z.object({
  // Postgres
  POSTGRES_USER: z.string().default("rlmforge"),
  POSTGRES_PASSWORD: z.string().default("rlmforge"),
  POSTGRES_DB: z.string().default("rlmforge"),
  POSTGRES_HOST: z.string().default("postgres"),
  POSTGRES_PORT: z.coerce.number().default(5432),
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url().optional(),

  // Redis / BullMQ
  REDIS_HOST: z.string().default("redis"),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_URL: z.string().default("redis://redis:6379"),

  // Qdrant
  QDRANT_URL: z.string().default("http://qdrant:6333"),
  QDRANT_COLLECTION: z.string().default("rlm_chunks"),

  // API
  API_PORT: z.coerce.number().default(8000),

  // Web
  NEXT_PUBLIC_API_URL: z.string().default("http://localhost:8000"),

  // RLM Runtime
  RLM_RUNTIME_URL: z.string().default("http://rlm-runtime:8787"),

  // NVIDIA
  NVIDIA_API_KEY: z.string().optional(),
  NVIDIA_REASONING_MODEL: z.string().default("z-ai/glm4.7"),
  NVIDIA_CODER_MODEL: z.string().default("qwen/qwen3-coder-480b-a35b-instruct"),

  // Firecrawl
  FIRECRAWL_API_KEY: z.string().optional(),

  // Langfuse
  LANGFUSE_PUBLIC_KEY: z.string().optional(),
  LANGFUSE_SECRET_KEY: z.string().optional(),
  LANGFUSE_HOST: z.string().default("http://langfuse:3000"),
});

const parsed = configSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:", parsed.error.format());
  throw new Error("Invalid environment variables");
}

export const config = parsed.data;
