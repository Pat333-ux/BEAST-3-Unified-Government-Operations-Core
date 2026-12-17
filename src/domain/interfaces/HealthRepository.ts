
import type { OperationalHealth } from "../entities/OperationalHealth.js";

export interface HealthFilters {
  serviceId?: string;
  status?: OperationalHealth["status"];
  checkedAfter?: Date;
  checkedBefore?: Date;
  checkSource?: OperationalHealth["checkSource"];
}

export interface HealthPagination {
  page: number;
  pageSize: number;
}

export interface HealthPage {
  items: OperationalHealth[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ServiceHealthSummary {
  serviceId: string;
  latestStatus: OperationalHealth["status"];
  lastCheckedAt: Date;
  averageResponseTimeMs: number;
  totalChecks: number;
  failedChecks: number;
  failureRate: number;
}

export interface HealthRepository {
  /**
   * Retrieve a health record by its unique identifier.
   */
  findById(id: string): Promise<OperationalHealth | null>;

  /**
   * Retrieve the latest health check for a service.
   */
  findLatestByServiceId(
    serviceId: string
  ): Promise<OperationalHealth | null>;

  /**
   * Retrieve health records matching the supplied filters.
   */
  list(
    filters: HealthFilters,
    pagination: HealthPagination
  ): Promise<HealthPage>;

  /**
   * Persist a new health check.
   */
  create(
    health: OperationalHealth
  ): Promise<OperationalHealth>;

  /**
   * Retrieve an operational summary for a service.
   */
  getServiceSummary(
    serviceId: string,
    since?: Date
  ): Promise<ServiceHealthSummary | null>;

  /**
   * Retrieve summaries for multiple registered services.
   */
  getAllServiceSummaries(
    since?: Date
  ): Promise<ServiceHealthSummary[]>;
}
