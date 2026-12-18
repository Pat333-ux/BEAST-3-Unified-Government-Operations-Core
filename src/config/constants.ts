
/**
 * BEAST 3.0 Unified Government Operations Core
 * Central Platform Constants
 *
 * Shared operational definitions for platform services,
 * integrations, security, audit, and service coordination.
 */

export const PLATFORM = Object.freeze({
  NAME: "BEAST-3-Unified-Government-Operations-Core",
  VERSION: "1.0.0",
  SYSTEM: "BEAST System 3.0",
  ENVIRONMENT: "production",
  DESCRIPTION:
    "Central operating infrastructure for coordinated digital public services."
});

export const API = Object.freeze({
  DEFAULT_PREFIX: "/api/v1",
  HEALTH_PATH: "/health",
  READINESS_PATH: "/ready",
  METRICS_PATH: "/metrics",
  DEFAULT_TIMEOUT_MS: 30000,
  MAX_REQUEST_SIZE: "1mb",
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100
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
  CONFIGURATION_CHANGED: "configuration.changed",
  WORKFLOW_STARTED: "workflow.started",
  WORKFLOW_COMPLETED: "workflow.completed",
  WORKFLOW_FAILED: "workflow.failed",
  DATA_ACCESS_RECORDED: "data.access_recorded",
  SECURITY_EVENT_DETECTED: "security.event_detected",
  ADMINISTRATIVE_ACTION: "administrative.action",
  WEBHOOK_RECEIVED: "webhook.received",
  WEBHOOK_REJECTED: "webhook.rejected"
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
  RETRY_BASE_DELAY_MS: 500,
  MAX_RETRY_DELAY_MS: 10000,
  REPLAY_WINDOW_SECONDS: 300,
  MAX_EVENT_AGE_SECONDS: 300,
  MAX_BATCH_SIZE: 100,
  IDEMPOTENCY_KEY_HEADER: "idempotency-key",
  SIGNATURE_HEADER: "x-beast-signature",
  TIMESTAMP_HEADER: "x-beast-timestamp"
});

export const SECURITY = Object.freeze({
  HASH_ALGORITHM: "sha256",
  SIGNATURE_ALGORITHM: "HMAC-SHA256",
  MINIMUM_REQUEST_ID_LENGTH: 8,
  MAXIMUM_REQUEST_ID_LENGTH: 128,
  DEFAULT_CLOCK_TOLERANCE_SECONDS: 60,
  DEFAULT_RATE_LIMIT_WINDOW_MS: 60000,
  DEFAULT_RATE_LIMIT_MAX_REQUESTS: 100,
  MAXIMUM_AUTHENTICATION_FAILURES: 5,
  DEFAULT_LOCKOUT_SECONDS: 900,
  REQUIRE_TLS_IN_PRODUCTION: true,
  DISALLOW_UNAUTHORIZED_SERVICE_REGISTRATION: true
});

export const OPERATIONAL = Object.freeze({
  DEFAULT_HEALTH_CHECK_TIMEOUT_MS: 5000,
  DEFAULT_SHUTDOWN_TIMEOUT_MS: 10000,
  DEFAULT_SERVICE_REFRESH_SECONDS: 60,
  DEFAULT_AUDIT_RETENTION_DAYS: 365,
  DEFAULT_METRICS_INTERVAL_SECONDS: 30,
  MAXIMUM_CONCURRENT_INTEGRATIONS: 50,
  MAXIMUM_WORKFLOW_DEPTH: 20
});

export const DATA_PROTECTION = Object.freeze({
  MINIMUM_SECRET_LENGTH: 32,
  REDACT_SENSITIVE_LOG_FIELDS: true,
  ALLOW_PII_IN_GENERAL_LOGS: false,
  REQUIRE_ACCESS_AUDITING: true,
  REQUIRE_ENCRYPTED_TRANSPORT: true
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
  INVALID_SIGNATURE: "BEAST_INVALID_SIGNATURE",
  REPLAY_DETECTED: "BEAST_REPLAY_DETECTED",
  CONFIGURATION_ERROR: "BEAST_CONFIGURATION_ERROR",
  INTERNAL_ERROR: "BEAST_INTERNAL_ERROR"
} as const);
