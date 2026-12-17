
import { randomUUID } from "node:crypto";

import type { OperationalHealth } from "../domain/entities/OperationalHealth.js";
import type { HealthRepository } from "../domain/interfaces/HealthRepository.js";

export interface HealthCheckInput {
  serviceId: string;
  status: OperationalHealth["status"];
  responseTimeMs: number;
  checkSource: OperationalHealth["checkSource"];
  message?: string;
}

export interface HealthCheckResult {
  health: OperationalHealth;
  isHealthy: boolean;
}

export class OperationalHealthService {
  constructor(
    private readonly repository: HealthRepository
  ) {}

  /**
   * Record a new operational health check.
   */
  async recordCheck(
    input: HealthCheckInput
  ): Promise<HealthCheckResult> {
    this.validateInput(input);

    const previous =
      await this.repository.findLatestByServiceId(
        input.serviceId
      );

    const now = new Date();

    const successful = input.status === "healthy";

    const consecutiveFailures = successful
      ? 0
      : (previous?.consecutiveFailures ?? 0) + 1;

    const consecutiveSuccesses = successful
      ? (previous?.consecutiveSuccesses ?? 0) + 1
      : 0;

    const health: OperationalHealth = {
      id: randomUUID(),
      serviceId: input.serviceId,
      status: input.status,
      checkedAt: now,
      responseTimeMs: input.responseTimeMs,
      consecutiveFailures,
      consecutiveSuccesses,
      checkSource: input.checkSource,
      message: input.message
    };

    const saved = await this.repository.create(health);

    return {
      health: saved,
      isHealthy: saved.status === "healthy"
    };
  }

  /**
   * Retrieve the latest health status for a service.
   */
  async getLatest(
    serviceId: string
  ): Promise<OperationalHealth | null> {
    if (!serviceId.trim()) {
      throw new Error("Service ID is required.");
    }

    return this.repository.findLatestByServiceId(
      serviceId
    );
  }

  /**
   * Retrieve a historical service health summary.
   */
  async getSummary(
    serviceId: string,
    since?: Date
  ) {
    if (!serviceId.trim()) {
      throw new Error("Service ID is required.");
    }

    if (since && Number.isNaN(since.getTime())) {
      throw new Error("Summary start date is invalid.");
    }

    return this.repository.getServiceSummary(
      serviceId,
      since
    );
  }

  /**
   * Retrieve platform-wide health summaries.
   */
  async getPlatformHealth(since?: Date) {
    if (since && Number.isNaN(since.getTime())) {
      throw new Error("Summary start date is invalid.");
    }

    return this.repository.getAllServiceSummaries(since);
  }

  /**
   * Validate incoming health check information.
   */
  private validateInput(input: HealthCheckInput): void {
    if (!input.serviceId.trim()) {
      throw new Error("Service ID is required.");
    }

    if (
      !Number.isFinite(input.responseTimeMs) ||
      input.responseTimeMs < 0
    ) {
      throw new Error(
        "Response time must be a non-negative number."
      );
    }

    if (
      input.message &&
      input.message.length > 500
    ) {
      throw new Error(
        "Health message cannot exceed 500 characters."
      );
    }
  }
}
