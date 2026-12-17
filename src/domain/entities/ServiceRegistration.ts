
import {
  SERVICE_CATEGORIES,
  SERVICE_STATUS,
  type ServiceStatus
} from "../../config/constants.js";

import {
  identifierSchema,
  serviceNameSchema,
  urlSchema
} from "../../config/validation.js";

import { z } from "zod";

export const serviceCategorySchema = z.enum([
  SERVICE_CATEGORIES.RESIDENT_SERVICES,
  SERVICE_CATEGORIES.BENEFITS_MODERNIZATION,
  SERVICE_CATEGORIES.RIGHTS_RESOLUTION,
  SERVICE_CATEGORIES.FAMILY_STABILITY,
  SERVICE_CATEGORIES.EXECUTIVE_ADMINISTRATION,
  SERVICE_CATEGORIES.MULTI_AGENCY_COORDINATION,
  SERVICE_CATEGORIES.OPERATIONAL_INTELLIGENCE,
  SERVICE_CATEGORIES.SECURITY_AND_AUDIT
]);

export const serviceStatusSchema = z.enum([
  SERVICE_STATUS.REGISTERED,
  SERVICE_STATUS.ACTIVE,
  SERVICE_STATUS.DEGRADED,
  SERVICE_STATUS.UNAVAILABLE,
  SERVICE_STATUS.DISABLED,
  SERVICE_STATUS.MAINTENANCE
]);

export const serviceRegistrationSchema = z.object({
  id: identifierSchema,

  name: serviceNameSchema,

  description: z.string().trim().min(10).max(1000),

  category: serviceCategorySchema,

  version: z.string().trim().min(1).max(50),

  baseUrl: urlSchema,

  healthCheckPath: z
    .string()
    .startsWith("/")
    .max(200)
    .default("/health"),

  status: serviceStatusSchema.default(
    SERVICE_STATUS.REGISTERED
  ),

  enabled: z.boolean().default(false),

  ownerOrganization: z.string().trim().min(2).max(200),

  capabilities: z
    .array(z.string().trim().min(2).max(100))
    .max(50)
    .default([]),

  createdAt: z.string().datetime({ offset: true }),

  updatedAt: z.string().datetime({ offset: true }),

  lastHealthCheckAt: z
    .string()
    .datetime({ offset: true })
    .nullable()
    .default(null)
});

export type ServiceRegistrationInput = z.input<
  typeof serviceRegistrationSchema
>;

export interface ServiceRegistration {
  id: string;
  name: string;
  description: string;
  category: z.infer<typeof serviceCategorySchema>;
  version: string;
  baseUrl: string;
  healthCheckPath: string;
  status: ServiceStatus;
  enabled: boolean;
  ownerOrganization: string;
  capabilities: string[];
  createdAt: string;
  updatedAt: string;
  lastHealthCheckAt: string | null;
}

export function createServiceRegistration(
  input: unknown
): ServiceRegistration {
  const validated = serviceRegistrationSchema.parse(input);

  return Object.freeze({
    ...validated,
    capabilities: Object.freeze([...validated.capabilities])
  }) as ServiceRegistration;
}

export function isServiceOperational(
  service: ServiceRegistration
): boolean {
  return (
    service.enabled &&
    service.status === SERVICE_STATUS.ACTIVE
  );
}
