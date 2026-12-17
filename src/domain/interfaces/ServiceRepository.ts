
import type { ServiceRegistration } from "../entities/ServiceRegistration.js";

export interface ServiceListFilters {
  category?: ServiceRegistration["category"];
  status?: ServiceRegistration["status"];
  enabled?: boolean;
  ownerOrganization?: string;
  search?: string;
}

export interface PaginationOptions {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ServiceRepository {
  /**
   * Retrieve a registered service by its unique identifier.
   */
  findById(id: string): Promise<ServiceRegistration | null>;

  /**
   * Retrieve a registered service by its canonical name.
   */
  findByName(name: string): Promise<ServiceRegistration | null>;

  /**
   * Return services matching the supplied filters.
   */
  list(
    filters: ServiceListFilters,
    pagination: PaginationOptions
  ): Promise<PaginatedResult<ServiceRegistration>>;

  /**
   * Persist a new service registration.
   * Implementations must enforce unique identifiers and names.
   */
  create(
    service: ServiceRegistration
  ): Promise<ServiceRegistration>;

  /**
   * Update an existing service registration.
   * Returns null when the service does not exist.
   */
  update(
    id: string,
    updates: Partial<ServiceRegistration>
  ): Promise<ServiceRegistration | null>;

  /**
   * Disable a service without immediately destroying its
   * registration or historical operational references.
   */
  disable(id: string): Promise<boolean>;

  /**
   * Check whether a service identifier is already registered.
   */
  existsById(id: string): Promise<boolean>;

  /**
   * Check whether a canonical service name is already registered.
   */
  existsByName(name: string): Promise<boolean>;
}
