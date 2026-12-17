
import type { IntegrationEvent } from "../entities/IntegrationEvent.js";

export interface IntegrationEventFilters {
  source?: string;
  destination?: string;
  status?: IntegrationEvent["status"];
  correlationId?: string;
  idempotencyKey?: string;
  eventType?: string;
  createdAfter?: Date;
  createdBefore?: Date;
}

export interface IntegrationEventPagination {
  page: number;
  pageSize: number;
}

export interface IntegrationEventPage {
  items: IntegrationEvent[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface IntegrationEventRepository {
  /**
   * Retrieve an event using its unique identifier.
   */
  findById(id: string): Promise<IntegrationEvent | null>;

  /**
   * Retrieve an event using its idempotency key.
   */
  findByIdempotencyKey(
    key: string
  ): Promise<IntegrationEvent | null>;

  /**
   * Find all events matching the supplied filters.
   */
  list(
    filters: IntegrationEventFilters,
    pagination: IntegrationEventPagination
  ): Promise<IntegrationEventPage>;

  /**
   * Persist a new integration event.
   * Implementations must enforce event ID and idempotency uniqueness.
   */
  create(
    event: IntegrationEvent
  ): Promise<IntegrationEvent>;

  /**
   * Update the status and permitted fields of an existing event.
   */
  update(
    id: string,
    updates: Partial<IntegrationEvent>
  ): Promise<IntegrationEvent | null>;

  /**
   * Retrieve events eligible for another processing attempt.
   */
  findRetryable(
    limit: number,
    before?: Date
  ): Promise<IntegrationEvent[]>;

  /**
   * Check whether an event identifier already exists.
   */
  existsById(id: string): Promise<boolean>;

  /**
   * Check whether an idempotency key has already been used.
   */
  existsByIdempotencyKey(key: string): Promise<boolean>;
}
