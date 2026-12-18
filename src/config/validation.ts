
import { z, type ZodSchema } from "zod";
import { ValidationError } from "./errors.js";

/**
 * BEAST 3.0 Central Validation Framework
 *
 * Establishes standardized validation for incoming
 * information across the unified operations platform.
 *
 * Validation does not replace authentication,
 * authorization, consent, or resource-level access checks.
 */

const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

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
  .trim()
  .max(2048)
  .url()
  .refine((value) => {
    try {
      const parsed = new URL(value);

      if (parsed.username || parsed.password) {
        return false;
      }

      const hostname = parsed.hostname.toLowerCase();

      return (
        parsed.protocol === "https:" ||
        (
          parsed.protocol === "http:" &&
          (
            hostname === "localhost" ||
            hostname === "127.0.0.1" ||
            hostname === "[::1]"
          )
        )
      );
    } catch {
      return false;
    }
  }, "Service URLs must use HTTPS outside local development.");

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

export const timestampSchema = z
  .string()
  .datetime({ offset: true });

export const metadataSchema = z
  .record(z.string(), z.unknown())
  .superRefine((value, context) => {
    if (Object.keys(value).length > 30) {
      context.addIssue({
        code: "custom",
        message: "Metadata cannot contain more than 30 fields."
      });
    }

    for (const [key, entry] of Object.entries(value)) {
      if (key.length > 100) {
        context.addIssue({
          code: "custom",
          path: [key],
          message: "Metadata keys cannot exceed 100 characters."
        });
      }

      if (entry === undefined) {
        context.addIssue({
          code: "custom",
          path: [key],
          message: "Metadata values cannot be undefined."
        });
      }
    }
  });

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

/**
 * Normalizes and limits plain text.
 *
 * This is not an HTML sanitizer.
 * Always use context-appropriate output encoding.
 */
export function sanitizeText(
  value: string,
  maximumLength = 500
): string {
  if (!Number.isSafeInteger(maximumLength) || maximumLength < 0) {
    throw new RangeError("Maximum text length must be a non-negative safe integer.");
  }

  return value
    .normalize("NFKC")
    .replace(CONTROL_CHARACTERS, "")
    .trim()
    .slice(0, maximumLength);
}
