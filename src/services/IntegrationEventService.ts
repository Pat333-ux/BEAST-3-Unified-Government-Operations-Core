
import type { IntegrationEvent } from "../domain/entities/IntegrationEvent.js";
import type {
  IntegrationEventFilters,
  IntegrationEventPagination,
  IntegrationEventPage,
  IntegrationEventRepository
} from "../domain/interfaces/IntegrationEventRepository.js";
import { CorrelationId } from "../domain/value-objects/CorrelationId.js";
import { IdempotencyKey } from "../domain/value-objects/IdempotencyKey.js";

export interface CreateIntegrationEventInput {
  id: string;
  type: string;
  source: string;
  destination: string;
  correlationId: string;
  idempotencyKey: string;
  payloadVersion: string;
  payload: Record<string, unknown>;
}

export class IntegrationEventService {
  constructor(
    private readonly repository: IntegrationEventRepository
  ) {}

  /**
   * Create and persist a new integration event.
   */
  async create(
    input: CreateIntegrationEventInput
  ): Promise<IntegrationEvent> {
    this.validateInput(input);

    const correlationId = CorrelationId.create(
      input.correlationId
    );

    const idempotencyKey = IdempotencyKey.create(
      input.idempotencyKey
    );

    const existing = await this.repository.findByIdempotencyKey(
      idempotencyKey.toString()
    );

    if (existing) {
      if (
        existing.source !== input.source ||
        existing.destination !== input.destination ||
        existing.type !== input.type
      ) {
        throw new Error(
          "Idempotency key was previously used for a different event."
        );
      }

      return existing;
    }

    const now = new Date();

    const event: IntegrationEvent = {
      id: input.id,
      type: input.type,
      source: input.source,
      destination: input.destination,
      correlationId: correlationId.toString(),
      idempotencyKey: idempotencyKey.toString(),
      status: "pending",
      createdAt: now,
      updatedAt: now,
      attemptCount: 0,
      payloadVersion: input.payloadVersion,
      payload: input.payload
    };

    return this.repository.create(event);
  }

  /**
   * Retrieve an integration event.
   */
  async getById(
    id: string
  ): Promise<IntegrationEvent | null> {
    if (!id.trim()) {
      throw new Error("Event ID is required.");
    }

    return this.repository.findById(id);
  }

  /**
   * List integration events with filters and pagination.
   */
  async list(
    filters: IntegrationEventFilters = {},
    pagination: IntegrationEventPagination = {
      page: 1,
      pageSize: 25
    }
  ): Promise<IntegrationEventPage> {
    this.validatePagination(pagination);

    if (
      filters.createdAfter &&
      Number.isNaN(filters.createdAfter.getTime())
    ) {
      throw new Error("Invalid created-after date.");
    }

    if (
      filters.createdBefore &&
      Number.isNaN(filters.createdBefore.getTime())
    ) {
      throw new Error("Invalid created-before date.");
    }

    if (
      filters.createdAfter &&
      filters.createdBefore &&
      filters.createdAfter > filters.createdBefore
    ) {
      throw new Error(
        "Created-after date cannot exceed created-before date."
      );
    }

    return this.repository.list(filters, pagination);
  }

  /**
   * Retrieve events eligible for retry.
   */
  async getRetryable(
    limit = 25,
    before?: Date
  ): Promise<IntegrationEvent[]> {
    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      throw new Error("Retry limit must be between 1 and 100.");
    }

    if (before && Number.isNaN(before.getTime())) {
      throw new Error("Invalid retry cutoff date.");
    }

    return this.repository.findRetryable(limit, before);
  }

  /**
   * Validate the integration event input.
   */
  private validateInput(
    input: CreateIntegrationEventInput
  ): void {
    const requiredFields = [
      input.id,
      input.type,
      input.source,
      input.destination,
      input.payloadVersion
    ];

    if (
      requiredFields.some(
        (field) => !field || !field.trim()
      )
    ) {
      throw new Error(
        "Event ID, type, source, destination, and payload version are required."
      );
    }

    if (input.id.length > 128) {
      throw new Error("Event ID cannot exceed 128 characters.");
    }

    if (input.type.length > 150) {
      throw new Error("Event type cannot exceed 150 characters.");
    }

    if (
      !input.payload ||
      typeof input.payload !== "object" ||
      Array.isArray(input.payload)
    ) {
      throw new Error("Event payload must be an object.");
    }

    if (Object.keys(input.payload).length > 100) {
      throw new Error("Event payload contains too many fields.");
    }
  }

  /**
   * Validate pagination parameters.
   */
  private validatePagination(
    pagination: IntegrationEventPagination
  ): void {
    if (
      !Number.isInteger(pagination.page) ||
      pagination.page < 1
    ) {
      throw new Error("Page must be a positive integer.");
    }

    if (
      !Number.isInteger(pagination.pageSize) ||
      pagination.pageSize < 1 ||
      pagination.pageSize > 100
    ) {
      throw new Error(
        "Page size must be between 1 and 100."
      );
    }
  }
}
