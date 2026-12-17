
import { z, type ZodSchema } from "zod";
import { ValidationError } from "./errors.js";

/**
 * BEAST 3.0 Central Validation Framework
 *
 * All external input must be validated before use.
 * Validation does not replace authentication,
 * authorization, consent, or resource-level access checks.
 */

export const identifierSchema = z
  .string()
  .trim()
  .min(3)
  .max(128)
  .regex(
    /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/,
    "Identifier contains unsupported characters."
  );

export const requestIdSchema = z
  .string()
  .trim()
  .min(8)
  .max(128)
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    "Request ID contains unsupported characters."
  );

export const serviceNameSchema = z
  .string()
  .trim()
  .min(3)
  .max(100)
  .regex(
    /^[a-zA-Z0-9][a-zA-Z0-9 ._-]*$/,
    "Service name contains unsupported characters."
  );

export const urlSchema = z
  .string()
  .url()
  .refine((value) => {
    const parsed = new URL(value);

    return (
      parsed.protocol === "https:" ||
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1"
    );
  }, "Service URLs must use HTTPS outside local development.");

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

export const timestampSchema = z
  .string()
  .datetime({ offset: true });

export const metadataSchema = z
  .record(z.string(), z.unknown())
  .refine(
    (value) => Object.keys(value).length <= 30,
    "Metadata cannot contain more than 30 fields."
  );

export interface ValidationResult<T> {
  success: true;
  data: T;
}

export function validateInput<T>(
  schema: ZodSchema<T>,
  input: unknown
): ValidationResult<T> {
  const result = schema.safeParse(input);

  if (!result.success) {
    const messages = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));

    throw new ValidationError(
      `Input validation failed: ${JSON.stringify(messages)}`
    );
  }

  return {
    success: true,
    data: result.data
  };
}

export function isValidIdentifier(
  value: unknown
): value is string {
  return identifierSchema.safeParse(value).success;
}

export function isValidRequestId(
  value: unknown
): value is string {
  return requestIdSchema.safeParse(value).success;
}

export function sanitizeText(
  value: string,
  maximumLength = 500
): string {
  return value
    .normalize("NFKC")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maximumLength);
}
