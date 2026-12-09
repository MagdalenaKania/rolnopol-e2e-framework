import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const rawEnvSchema = z.object({
  BASE_URL: z.string().url().default("http://localhost:3000"),
  API_BASE_URL: z.string().url().optional(),
  TEST_ENV: z.enum(["local", "ci", "staging"]).default("local"),
  HEADLESS: z
    .string()
    .optional()
    .transform((value) => value !== "false"),
  CI: z
    .string()
    .optional()
    .transform((value) => value === "true" || value === "1"),
});

const parsedEnv = rawEnvSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const details = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment configuration: ${details}`);
}

const normalizedBaseUrl = parsedEnv.data.BASE_URL.replace(/\/+$/, "");

export const env = {
  BASE_URL: normalizedBaseUrl,
  API_BASE_URL: (parsedEnv.data.API_BASE_URL ?? `${normalizedBaseUrl}/api/v1`).replace(/\/+$/, ""),
  TEST_ENV: parsedEnv.data.TEST_ENV,
  HEADLESS: parsedEnv.data.HEADLESS,
  CI: parsedEnv.data.CI,
} as const;

export type EnvConfig = typeof env;
