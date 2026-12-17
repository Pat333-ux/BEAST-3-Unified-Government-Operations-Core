
/**
 * BEAST 3.0 Unified Government Operations Core
 * Central Platform Constants
 */

export const PLATFORM = Object.freeze({
  NAME: "BEAST-3-Unified-Government-Operations-Core",
  VERSION: "1.0.0",
  SYSTEM: "BEAST System 3.0",
  DESCRIPTION:
    "Central operating infrastructure for coordinated digital public services."
});

export const API = Object.freeze({
  DEFAULT_PREFIX: "/api/v1",
  HEALTH_PATH: "/health",
  READINESS_PATH: "/ready",
  METRICS_PATH: "/metrics",
  DEFAULT_TIMEOUT_MS: 30000,
  MAX_REQUEST_SIZE: "1mb"
});

export const SERVICE_STATUS = Object.freeze({
  REGISTERED: "registered",
  ACTIVE: "active",
  DEGRADED: "degraded",
  UNAVAILABLE: "unavailable",
  DISABLED: "disabled",
  MAINTENANCE: "maintenance"
} as const);

export type ServiceStatus =
  (typeof SERVICE_STATUS)[keyof typeof SERVICE_STATUS];

export const SERVICE_CATEGORIES = Object.freeze({
  RESIDENT_SERVICES: "resident-services",
  BENEFITS_MODERNIZATION: "benefits-modernization",
  RIGHTS_RESOLUTION: "rights-resolution",
  FAMILY_STABILITY: "family-stability",
  EXECUTIVE_ADMINISTRATION: "executive-administration",
  MULTI_AGENCY_COORDINATION: "multi-agency-coordination",
  OPERATIONAL_INTELLIGENCE: "operational-intelligence",
  SECURITY_AND_AUDIT: "security-and-audit"
} as const);

export const AUDIT_EVENT_TYPES = Object.freeze({
  SYSTEM_STARTED: "system.started",
  SYSTEM_STOPPED: "system.stopped",
  SERVICE_REGISTERED: "service.registered",
  SERVICE_UPDATED: "service.updated",
  SERVICE_DISABLED: "service.disabled",
  SERVICE_HEALTH_CHANGED: "service.health_changed",
  AUTHENTICATION_SUCCEEDED: "authentication.succeeded",
  AUTHENTICATION_FAILED: "authentication.failed",
  AUTHORIZATION_DENIED: "authorization.denied",
  INTEGRATION_REQUESTED: "integration.requested",
  INTEGRATION_COMPLETED: "integration.completed",
  INTEGRATION_FAILED: "integration.failed",
  CONFIGURATION_CHANGED: "configuration.changed"
} as const);

export const ACCESS_ROLES = Object.freeze({
  PLATFORM_ADMINISTRATOR: "platform_administrator",
  OPERATIONS_ADMINISTRATOR: "operations_administrator",
  SERVICE_OPERATOR: "service_operator",
  AUDITOR: "auditor",
  INTEGRATION_SERVICE: "integration_service",
  RESIDENT: "resident"
} as const);

export type AccessRole =
  (typeof ACCESS_ROLES)[keyof typeof ACCESS_ROLES];

export const INTEGRATION = Object.freeze({
  DEFAULT_TIMEOUT_MS: 15000,
  MAX_RETRIES: 3,
  REPLAY_WINDOW_SECONDS: 300,
  MAX_EVENT_AGE_SECONDS: 300,
  MAX_BATCH_SIZE: 100,
  IDEMPOTENCY_KEY_HEADER: "idempotency-key",
  SIGNATURE_HEADER: "x-beast-signature",
  TIMESTAMP_HEADER: "x-beast-timestamp"
});

export const SECURITY = Object.freeze({
  HASH_ALGORITHM: "sha256",
  MINIMUM_REQUEST_ID_LENGTH: 8,
  MAXIMUM_REQUEST_ID_LENGTH: 128,
  DEFAULT_CLOCK_TOLERANCE_SECONDS: 60,
  DEFAULT_RATE_LIMIT_WINDOW_MS: 60000,
  DEFAULT_RATE_LIMIT_MAX_REQUESTS: 100
});

export const OPERATIONAL = Object.freeze({
  DEFAULT_HEALTH_CHECK_TIMEOUT_MS: 5000,
  DEFAULT_SHUTDOWN_TIMEOUT_MS: 10000,
  DEFAULT_SERVICE_REFRESH_SECONDS: 60,
  DEFAULT_AUDIT_RETENTION_DAYS: 365
});

export const ERROR_CODES = Object.freeze({
  VALIDATION_ERROR: "BEAST_VALIDATION_ERROR",
  AUTHENTICATION_REQUIRED: "BEAST_AUTHENTICATION_REQUIRED",
  ACCESS_DENIED: "BEAST_ACCESS_DENIED",
  RESOURCE_NOT_FOUND: "BEAST_RESOURCE_NOT_FOUND",
  SERVICE_UNAVAILABLE: "BEAST_SERVICE_UNAVAILABLE",
  INTEGRATION_FAILURE: "BEAST_INTEGRATION_FAILURE",
  DUPLICATE_REQUEST: "BEAST_DUPLICATE_REQUEST",
  RATE_LIMIT_EXCEEDED: "BEAST_RATE_LIMIT_EXCEEDED",
  INTERNAL_ERROR: "BEAST_INTERNAL_ERROR"
} as const);
