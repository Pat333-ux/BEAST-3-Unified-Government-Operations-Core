
import { randomUUID } from "node:crypto";
import { z } from "zod";

const correlationIdSchema = z
  .string()
  .uuid("Correlation ID must be a valid UUID.");

export class CorrelationId {
  private constructor(private readonly value: string) {}

  /**
   * Generate a new correlation ID for an operation.
   */
  static generate(): CorrelationId {
    return new CorrelationId(randomUUID());
  }

  /**
   * Validate and create a correlation ID from an existing value.
   */
  static create(input: string): CorrelationId {
    const result = correlationIdSchema.safeParse(input);

    if (!result.success) {
      throw new Error("Invalid correlation ID.");
    }

    return new CorrelationId(result.data);
  }

  toString(): string {
    return this.value;
  }

  equals(other: CorrelationId): boolean {
    return this.value === other.value;
  }
}
