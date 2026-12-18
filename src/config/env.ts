
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const booleanSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

const positiveInteger = z.coerce
  .number()
  .int()
  .positive()
  .safe();

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!value) return true;

      try {
        const parsed = new URL(value);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    "External service URLs must use HTTPS."
  );

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  APP_NAME: z
    .string()
    .min(1)
    .max(128)
    .default("BEAST-3-Unified-Government-Operations-Core"),

  APP_VERSION: z.string().min(1).max(32).default("1.0.0"),

  PORT: positiveInteger.max(65535).default(3000),

  HOST: z.string().min(1).default("127.0.0.1"),

  API_PREFIX: z
    .string()
    .regex(/^\/[a-zA-Z0-9/_-]*$/)
    .default("/api/v1"),

  API_REQUEST_TIMEOUT_MS: positiveInteger.max(120000).default(30000),

  API_MAX_REQUEST_SIZE: z
    .string()
    .regex(/^[1-9][0-9]*(kb|mb)$/i)
    .default("1mb"),

  JWT_ISSUER: z.string().min(1).max(255),

  JWT_AUDIENCE: z.string().min(1).max(255),

  JWT_PUBLIC_KEY_PATH: z.string().default(""),

  JWT_JWKS_URL: optionalUrl.optional().default(""),

  JWT_CLOCK_TOLERANCE_SECONDS: z.coerce
    .number()
    .int()
    .min(0)
    .max(300)
    .default(60),

  CORS_ALLOWED_ORIGINS: z.string().default("http://localhost:3000"),

  CORS_ALLOW_CREDENTIALS: booleanSchema.default("false"),

  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),

  LOG_PRETTY: booleanSchema.default("true"),

  DATABASE_URL: z.string().default(""),

  DATABASE_POOL_MIN: z.coerce.number().int().min(0).max(100).default(2),

  DATABASE_POOL_MAX: positiveInteger.max(100).default(10),

  SERVICE_REGISTRY_ENABLED: booleanSchema.default("true"),

  SERVICE_REGISTRY_REFRESH_SECONDS: positiveInteger.max(86400).default(60),

  SERVICE_HEALTH_CHECK_TIMEOUT_MS: positiveInteger.max(120000).default(5000),

  INTEGRATION_ENGINE_ENABLED: booleanSchema.default("false"),

  INTEGRATION_REQUEST_TIMEOUT_MS: positiveInteger.max(120000).default(15000),

  INTEGRATION_MAX_RETRIES: z.coerce.number().int().min(0).max(10).default(3),

  INTEGRATION_REPLAY_WINDOW_SECONDS: positiveInteger.max(3600).default(300),

  AUDIT_ENGINE_ENABLED: booleanSchema.default("true"),

  AUDIT_RETENTION_DAYS: positiveInteger.max(36500).default(365),

  AUDIT_HASH_ALGORITHM: z.literal("sha256").default("sha256"),

  HEALTH_CHECK_ENABLED: booleanSchema.default("true"),

  READINESS_CHECK_ENABLED: booleanSchema.default("true"),

  METRICS_ENABLED: booleanSchema.default("true"),

  RATE_LIMIT_ENABLED: booleanSchema.default("true"),

  RATE_LIMIT_WINDOW_MS: positiveInteger.max(3600000).default(60000),

  RATE_LIMIT_MAX_REQUESTS: positiveInteger.max(100000).default(100),

  EXTERNAL_INTEGRATION_BASE_URL: optionalUrl.default(""),

  EXTERNAL_INTEGRATION_CLIENT_ID: z.string().max(255).default(""),

  EXTERNAL_INTEGRATION_SECRET: z.string().default(""),

  RESIDENT_SERVICES_ENABLED: booleanSchema.default("false"),

  BENEFITS_ENGINE_ENABLED: booleanSchema.default("false"),

  RIGHTS_RESOLUTION_ENABLED: booleanSchema.default("false"),

  FAMILY_STABILITY_ENABLED: booleanSchema.default("false"),

  EXECUTIVE_ADMINISTRATION_ENABLED: booleanSchema.default("false"),

  TRUST_PROXY: booleanSchema.default("false"),

  SHUTDOWN_TIMEOUT_MS: positiveInteger.max(120000).default(10000)
}).superRefine((config, context) => {
  if (config.DATABASE_POOL_MIN > config.DATABASE_POOL_MAX) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["DATABASE_POOL_MIN"],
      message: "DATABASE_POOL_MIN cannot exceed DATABASE_POOL_MAX."
    });
  }

  if (
    config.INTEGRATION_ENGINE_ENABLED &&
    (!config.EXTERNAL_INTEGRATION_BASE_URL ||
      !config.EXTERNAL_INTEGRATION_CLIENT_ID ||
      config.EXTERNAL_INTEGRATION_SECRET.length < 32)
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["INTEGRATION_ENGINE_ENABLED"],
      message: "Enabled integrations require an HTTPS endpoint, client ID, and secret of at least 32 characters."
    });
  }

  if (config.NODE_ENV === "production") {
    if (!config.JWT_PUBLIC_KEY_PATH && !config.JWT_JWKS_URL) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["JWT_PUBLIC_KEY_PATH"],
        message: "Production requires a trusted JWT public key or JWKS URL."
      });
    }

    if (config.LOG_PRETTY) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["LOG_PRETTY"],
        message: "Pretty logging must be disabled in production."
      });
    }

    if (config.CORS_ALLOWED_ORIGINS.includes("*")) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["CORS_ALLOWED_ORIGINS"],
        message: "Wildcard CORS origins are not permitted in production."
      });
    }

    if (config.HOST === "127.0.0.1" || config.HOST === "localhost") {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["HOST"],
        message: "Production HOST must be explicitly configured."
      });
    }

    if (!config.DATABASE_URL) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["DATABASE_URL"],
        message: "Production requires an explicitly configured database."
      });
    }

    if (!config.AUDIT_ENGINE_ENABLED) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["AUDIT_ENGINE_ENABLED"],
        message: "The audit engine must be enabled in production."
      });
    }
  }

  if (
    config.CORS_ALLOW_CREDENTIALS &&
    config.CORS_ALLOWED_ORIGINS.includes("*")
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["CORS_ALLOWED_ORIGINS"],
      message: "Credentialed CORS cannot use wildcard origins."
    });
  }
});

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  const errors = result.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(
    `BEAST Operations Core configuration validation failed:\n${errors}`
  );
}

export const env = Object.freeze(result.data);

export type Environment = z.infer<typeof environmentSchema>;
