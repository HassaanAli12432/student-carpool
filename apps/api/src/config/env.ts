import { config } from "dotenv";
import { z } from "zod";

config();
config({ path: "../../.env", override: false });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(24),
  JWT_REFRESH_SECRET: z.string().min(24),
  OTP_DEV_MODE: z.coerce.boolean().default(true)
});

export const env = envSchema.parse(process.env);
