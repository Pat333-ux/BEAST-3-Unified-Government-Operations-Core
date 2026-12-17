
import { z } from "zod";
import { identifierSchema } from "../../config/validation.js";

export const integrationEventStatusSchema = z.enum([
  "pending",
  "processing",
  "completed",
  "failed",
  "rejected"
]);

export const integrationEventTypeSchema = z.enum([
  "service.registered",
  "service.updated",
  "service.health_changed",
  "resident.service_requested",
  "benefits.workflow_updated",
  "rights.resolution_updated",
  "family.stability_updated",
  "administration.action_recorded",
  "integration.requested",
  "integration.completed",
  "integration.failed"
]);

export const integrationEventSchema = z.object({
  id: identifierSchema,

  eventType: integrationEventTypeSchema,

  sourceServiceId: identifierSchema,

  destinationServiceId: identifierSchema.nullable(),

  correlationId: identifierSchema,

  idempotencyKey: z.string().min(8).max(200),

  status: integrationEventStatusSchema.default("pending"),

  occurredAt: z.string().datetime({ offset: true }),

  receivedAt: z.string().datetime({ offset: true }),

  processedAt: z
    .string()
    .datetime({ offset: true })
    .nullable()
    .default(null),

  attemptCount: z.number().int().min(0).max(100).default(0),

  payloadVersion: z.string().min(1).max(30),

  payload: z.record(z.string(), z.unknown()),

  failureCode: z.string().max(100).nullable().default(null)
});

export type IntegrationEvent = z.infer<
  typeof integrationEventSchema
>;

export function createIntegrationEvent(
  input: unknown
): IntegrationEvent {
  const validated = integrationEventSchema.parse(input);

  return {
    ...validated,
    payload: { ...validated.payload }
  };
}

export function isEventTerminal(
  event: IntegrationEvent
): boolean {
  return (
    event.status === "completed" ||
    event.status === "failed" ||
    event.status === "rejected"
  );
}

export function canRetryEvent(
  event: IntegrationEvent,
  maximumAttempts = 3
): boolean {
  return (
    event.status === "failed" &&
    event.attemptCount < maximumAttempts
  );
}
