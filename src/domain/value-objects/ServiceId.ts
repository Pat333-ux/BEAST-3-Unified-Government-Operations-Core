
import { z } from "zod";

const serviceIdSchema = z
  .string()
  .trim()
  .min(3, "Service ID must contain at least 3 characters.")
  .max(100, "Service ID cannot exceed 100 characters.")
  .regex(
    /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/,
    "Service ID may contain only letters, numbers, periods, underscores, and hyphens."
  );

export class ServiceId {
  private constructor(private readonly value: string) {}

  /**
   * Validate and create a service identifier.
   */
  static create(input: string): ServiceId {
    const result = serviceIdSchema.safeParse(input);

    if (!result.success) {
      throw new Error(
        result.error.issues
          .map((issue) => issue.message)
          .join("; ")
      );
    }

    return new ServiceId(result.data);
  }

  /**
   * Create a ServiceId from an existing trusted identifier.
   * Validation is still performed.
   */
  static fromTrustedValue(input: string): ServiceId {
    return ServiceId.create(input);
  }

  /**
   * Return the underlying identifier.
   */
  toString(): string {
    return this.value;
  }

  /**
   * Compare two service identifiers.
   */
  equals(other: ServiceId): boolean {
    return this.value === other.value;
  }
}
