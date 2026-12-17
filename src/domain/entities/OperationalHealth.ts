
import { z } from "zod";
import { identifierSchema } from "../../config/validation.js";

export const healthStatusSchema = z.enum([
  "healthy",
  "degraded",
  "unhealthy",
  "unknown"
]);

export const healthCheckSchema = z.object({
  id: identifierSchema,

  serviceId: identifierSchema,

  status: healthStatusSchema,

  checkedAt: z.string().datetime({ offset: true }),

  responseTimeMs: z.number().min(0).max(300000).nullable(),

  consecutiveFailures: z.number().int().min(0).default(0),

  consecutiveSuccesses: z.number().int().min(0).default(0),

  checkSource: z.string().min(2).max(100),

  message: z.string().max(500).nullable().default(null)
});

export type HealthStatus = z.infer<typeof healthStatusSchema>;

export type HealthCheck = z.infer<typeof healthCheckSchema>;

export interface OperationalHealthSummary {
  serviceId: string;
  status: HealthStatus;
  lastCheckedAt: string | null;
  averageResponseTimeMs: number | null;
  totalChecks: number;
  failedChecks: number;
}

export function createHealthCheck(
  input: unknown
): HealthCheck {
  return healthCheckSchema.parse(input);
}

export function isServiceHealthy(
  health: HealthCheck
): boolean {
  return health.status === "healthy";
}

export function calculateFailureRate(
  totalChecks: number,
  failedChecks: number
): number {
  if (totalChecks <= 0) {
    return 0;
  }

  const safeFailures = Math.min(
    Math.max(failedChecks, 0),
    totalChecks
  );

  return Number(
    ((safeFailures / totalChecks) * 100).toFixed(2)
  );
}

export function createHealthSummary(
  serviceId: string,
  checks: readonly HealthCheck[]
): OperationalHealthSummary {
  const serviceChecks = checks
    .filter((check) => check.serviceId === serviceId)
    .sort(
      (a, b) =>
        Date.parse(b.checkedAt) - Date.parse(a.checkedAt)
    );

  const latest = serviceChecks[0];

  const successfulResponseTimes = serviceChecks
    .filter(
      (check) =>
        check.status === "healthy" &&
        check.responseTimeMs !== null
    )
    .map((check) => check.responseTimeMs as number);

  const average =
    successfulResponseTimes.length > 0
      ? successfulResponseTimes.reduce(
          (total, value) => total + value,
          0
        ) / successfulResponseTimes.length
      : null;

  return {
    serviceId,
    status: latest?.status ?? "unknown",
    lastCheckedAt: latest?.checkedAt ?? null,
    averageResponseTimeMs:
      average === null ? null : Number(average.toFixed(2)),
    totalChecks: serviceChecks.length,
    failedChecks: serviceChecks.filter(
      (check) =>
        check.status === "unhealthy" ||
        check.status === "degraded"
    ).length
  };
}
