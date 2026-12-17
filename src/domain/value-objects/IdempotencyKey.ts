
import { randomUUID } from "node:crypto";
import { z } from "zod";

const idempotencyKeySchema = z
  .string()
  .trim()
  .min(16, "Idempotency key must contain at least 16 characters.")
  .max(128, "Idempotency key cannot exceed 128 characters.")
  .regex(
    /^[a-zA-Z0-9._:-]+$/,
    "Idempotency key contains unsupported characters."
  );

export class IdempotencyKey {
  private constructor(private readonly value: string) {}

  /**
   * Generate a new unique idempotency key.
   */
  static generate(): IdempotencyKey {
    return new IdempotencyKey(randomUUID());
  }

  /**
   * Validate and create an idempotency key.
   */
  static create(input: string): IdempotencyKey {
    const result = idempotencyKeySchema.safeParse(input);

    if (!result.success) {
      throw new Error(
        result.error.issues
          .map((issue) => issue.message)
          .join("; ")
      );
    }

    return new IdempotencyKey(result.data);
  }

  /**
   * Return the underlying key.
   */
  toString(): string {
    return this.value;
  }

  /**
   * Compare two idempotency keys.
   */
  equals(other: IdempotencyKey): boolean {
    return this.value === other.value;
  }
}
