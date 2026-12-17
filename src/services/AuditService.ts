
import { createHash, randomUUID } from "node:crypto";

export type AuditSeverity =
  | "info"
  | "warning"
  | "critical";

export type AuditOutcome =
  | "success"
  | "failure"
  | "denied";

export interface AuditEventInput {
  actorId: string;
  actorType: "resident" | "operator" | "administrator" | "service";
  action: string;
  resourceType: string;
  resourceId: string;
  outcome: AuditOutcome;
  severity: AuditSeverity;
  correlationId?: string;
  requestId?: string;
  reason?: string;
  metadata?: Record<string, unknown>;
}

export interface AuditEvent {
  id: string;
  actorId: string;
  actorType: AuditEventInput["actorType"];
  action: string;
  resourceType: string;
  resourceId: string;
  outcome: AuditOutcome;
  severity: AuditSeverity;
  correlationId?: string;
  requestId?: string;
  reason?: string;
  metadata: Record<string, unknown>;
  occurredAt: Date;
  integrityHash: string;
}

export interface AuditRepository {
  create(event: AuditEvent): Promise<AuditEvent>;

  findById(id: string): Promise<AuditEvent | null>;

  list(filters: {
    actorId?: string;
    action?: string;
    resourceType?: string;
    resourceId?: string;
    outcome?: AuditOutcome;
    severity?: AuditSeverity;
    from?: Date;
    to?: Date;
  }, pagination: {
    page: number;
    pageSize: number;
  }): Promise<{
    items: AuditEvent[];
    totalItems: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }>;
}

export class AuditService {
  constructor(
    private readonly repository: AuditRepository
  ) {}

  /**
   * Record an accountability event.
   */
  async record(
    input: AuditEventInput
  ): Promise<AuditEvent> {
    this.validateInput(input);

    const eventWithoutHash = {
      id: randomUUID(),
      actorId: input.actorId,
      actorType: input.actorType,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      outcome: input.outcome,
      severity: input.severity,
      correlationId: input.correlationId,
      requestId: input.requestId,
      reason: input.reason,
      metadata: this.sanitizeMetadata(input.metadata ?? {}),
      occurredAt: new Date()
    };

    const integrityHash = createHash("sha256")
      .update(this.stableSerialize(eventWithoutHash))
      .digest("hex");

    const event: AuditEvent = {
      ...eventWithoutHash,
      integrityHash
    };

    return this.repository.create(event);
  }

  /**
   * Retrieve an audit event by identifier.
   */
  async getById(id: string): Promise<AuditEvent | null> {
    if (!id.trim()) {
      throw new Error("Audit event ID is required.");
    }

    return this.repository.findById(id);
  }

  /**
   * Search audit events using controlled filters.
   */
  async list(
    filters: Parameters<AuditRepository["list"]>[0] = {},
    pagination: { page: number; pageSize: number } = {
      page: 1,
      pageSize: 25
    }
  ) {
    if (
      !Number.isInteger(pagination.page) ||
      pagination.page < 1 ||
      !Number.isInteger(pagination.pageSize) ||
      pagination.pageSize < 1 ||
      pagination.pageSize > 100
    ) {
      throw new Error("Invalid audit pagination.");
    }

    if (
      filters.from &&
      Number.isNaN(filters.from.getTime())
    ) {
      throw new Error("Invalid audit start date.");
    }

    if (
      filters.to &&
      Number.isNaN(filters.to.getTime())
    ) {
      throw new Error("Invalid audit end date.");
    }

    if (
      filters.from &&
      filters.to &&
      filters.from > filters.to
    ) {
      throw new Error("Audit start date exceeds end date.");
    }

    return this.repository.list(filters, pagination);
  }

  /**
   * Validate required audit information.
   */
  private validateInput(input: AuditEventInput): void {
    const required = [
      input.actorId,
      input.action,
      input.resourceType,
      input.resourceId
    ];

    if (
      required.some(
        (value) => !value || !value.trim()
      )
    ) {
      throw new Error(
        "Actor, action, resource type, and resource ID are required."
      );
    }

    if (input.action.length > 150) {
      throw new Error("Audit action is too long.");
    }

    if (input.reason && input.reason.length > 500) {
      throw new Error("Audit reason is too long.");
    }
  }

  /**
   * Remove potentially sensitive metadata fields.
   */
  private sanitizeMetadata(
    metadata: Record<string, unknown>
  ): Record<string, unknown> {
    const blocked = new Set([
      "password",
      "token",
      "authorization",
      "secret",
      "ssn",
      "socialSecurityNumber",
      "dateOfBirth",
      "medicalRecord",
      "healthInformation"
    ]);

    const sanitized: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(metadata)) {
      if (
        blocked.has(key) ||
        /password|token|secret|ssn|medical|health|authorization/i.test(key)
      ) {
        continue;
      }

      if (
        value === null ||
        ["string", "number", "boolean"].includes(typeof value)
      ) {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  /**
   * Serialize objects with deterministic key ordering.
   */
  private stableSerialize(value: unknown): string {
    if (value instanceof Date) {
      return JSON.stringify(value.toISOString());
    }

    if (Array.isArray(value)) {
      return `[${value
        .map((item) => this.stableSerialize(item))
        .join(",")}]`;
    }

    if (value !== null && typeof value === "object") {
      const record = value as Record<string, unknown>;

      const entries = Object.keys(record)
        .sort()
        .map(
          (key) =>
            `${JSON.stringify(key)}:${this.stableSerialize(record[key])}`
        );

      return `{${entries.join(",")}}`;
    }

    return JSON.stringify(value) ?? "null";
  }
}
