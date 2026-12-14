import { z } from "zod";

// Bun carrega o .env automaticamente: não é preciso dotenv.
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "staging", "production"]).default("development"),
  TZ: z.string().default("Africa/Luanda"),
  PORT: z.coerce.number().int().default(3000),
  APP_URL: z.string().url(),
  API_URL: z.string().url(),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().optional(),
  BETTER_AUTH_SECRET: z.string().min(16).optional(),
  BETTER_AUTH_URL: z.string().url().optional(),
  S3_ENDPOINT: z.string().url().optional(),
  S3_REGION: z.string().default("auto"),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  AI_PROVIDER: z.string().optional(),
  AI_API_KEY: z.string().optional(),
  AI_MODEL: z.string().optional(),
  MEMBER_COUNTRY_CODE: z
    .string()
    .regex(/^[A-Z]{3}$/)
    .default("ANG"),
});

export type Env = z.infer<typeof schema>;
export const loadEnv = (source: Record<string, string | undefined> = process.env): Env =>
  schema.parse(source);
