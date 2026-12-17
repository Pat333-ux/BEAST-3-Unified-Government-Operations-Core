
import type { ServiceRegistration } from "../domain/entities/ServiceRegistration.js";
import type {
  PaginatedResult,
  ServiceListFilters,
  ServiceRepository,
  PaginationOptions
} from "../domain/interfaces/ServiceRepository.js";
import { ServiceId } from "../domain/value-objects/ServiceId.js";

export interface RegisterServiceInput {
  id: string;
  name: string;
  description: string;
  category: ServiceRegistration["category"];
  version: string;
  baseUrl: string;
  healthCheckPath?: string;
  enabled?: boolean;
  ownerOrganization: string;
  capabilities: string[];
}

export interface UpdateServiceInput {
  name?: string;
  description?: string;
  category?: ServiceRegistration["category"];
  version?: string;
  baseUrl?: string;
  healthCheckPath?: string;
  enabled?: boolean;
  ownerOrganization?: string;
  capabilities?: string[];
}

export class ServiceRegistryService {
  constructor(
    private readonly repository: ServiceRepository
  ) {}

  /**
   * Register a new service in the central registry.
   */
  async register(
    input: RegisterServiceInput
  ): Promise<ServiceRegistration> {
    const serviceId = ServiceId.create(input.id);

    if (await this.repository.existsById(serviceId.toString())) {
      throw new Error("A service with this ID already exists.");
    }

    if (await this.repository.existsByName(input.name)) {
      throw new Error("A service with this name already exists.");
    }

    const now = new Date();

    const service: ServiceRegistration = {
      id: serviceId.toString(),
      name: input.name,
      description: input.description,
      category: input.category,
      version: input.version,
      baseUrl: input.baseUrl,
      healthCheckPath: input.healthCheckPath ?? "/health",
      status: "unknown",
      enabled: input.enabled ?? true,
      ownerOrganization: input.ownerOrganization,
      capabilities: input.capabilities,
      createdAt: now,
      updatedAt: now
    };

    return this.repository.create(service);
  }

  /**
   * Retrieve a registered service.
   */
  async getById(
    id: string
  ): Promise<ServiceRegistration | null> {
    const serviceId = ServiceId.create(id);

    return this.repository.findById(serviceId.toString());
  }

  /**
   * Retrieve a service by its canonical name.
   */
  async getByName(
    name: string
  ): Promise<ServiceRegistration | null> {
    if (!name.trim()) {
      throw new Error("Service name is required.");
    }

    return this.repository.findByName(name.trim());
  }

  /**
   * List registered services with filtering and pagination.
   */
  async list(
    filters: ServiceListFilters = {},
    pagination: PaginationOptions = {
      page: 1,
      pageSize: 25
    }
  ): Promise<PaginatedResult<ServiceRegistration>> {
    this.validatePagination(pagination);

    return this.repository.list(filters, pagination);
  }

  /**
   * Update an existing service registration.
   */
  async update(
    id: string,
    updates: UpdateServiceInput
  ): Promise<ServiceRegistration> {
    const serviceId = ServiceId.create(id);

    if (
      updates.name &&
      await this.repository.existsByName(updates.name)
    ) {
      const existing = await this.repository.findByName(updates.name);

      if (existing?.id !== serviceId.toString()) {
        throw new Error("A service with this name already exists.");
      }
    }

    const updated = await this.repository.update(
      serviceId.toString(),
      {
        ...updates,
        updatedAt: new Date()
      }
    );

    if (!updated) {
      throw new Error("Service registration was not found.");
    }

    return updated;
  }

  /**
   * Disable a registered service without deleting its history.
   */
  async disable(id: string): Promise<void> {
    const serviceId = ServiceId.create(id);

    const disabled = await this.repository.disable(
      serviceId.toString()
    );

    if (!disabled) {
      throw new Error("Service registration was not found.");
    }
  }

  /**
   * Validate pagination inputs.
   */
  private validatePagination(
    pagination: PaginationOptions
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
