
import { ERROR_CODES } from "./constants.js";

export type BeastErrorCode =
  (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export interface BeastErrorDetails {
  code: BeastErrorCode;
  message: string;
  statusCode: number;
  retryable: boolean;
  correlationId?: string;
  details?: Record<string, unknown>;
}

export interface BeastErrorResponse {
  error: {
    code: BeastErrorCode;
    message: string;
    correlationId?: string;
  };
}

export class BeastError extends Error {
  public readonly code: BeastErrorCode;
  public readonly statusCode: number;
  public readonly retryable: boolean;
  public readonly correlationId?: string;
  public readonly details?: Readonly<Record<string, unknown>>;

  constructor(options: BeastErrorDetails) {
    super(options.message);

    this.name = new.target.name;
    this.code = options.code;
    this.statusCode = options.statusCode;
    this.retryable = options.retryable;

    this.correlationId = options.correlationId;
    this.details = options.details
      ? Object.freeze({ ...options.details })
      : undefined;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON(): BeastErrorResponse {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.correlationId
          ? { correlationId: this.correlationId }
          : {})
      }
    };
  }
}

export class ValidationError extends BeastError {
  constructor(message = "The submitted information is invalid.") {
    super({
      code: ERROR_CODES.VALIDATION_ERROR,
      message,
      statusCode: 400,
      retryable: false
    });
  }
}

export class AuthenticationError extends BeastError {
  constructor(message = "Authentication is required.") {
    super({
      code: ERROR_CODES.AUTHENTICATION_REQUIRED,
      message,
      statusCode: 401,
      retryable: false
    });
  }
}

export class AuthorizationError extends BeastError {
  constructor(message = "You are not authorized to perform this action.") {
    super({
      code: ERROR_CODES.ACCESS_DENIED,
      message,
      statusCode: 403,
      retryable: false
    });
  }
}

export class NotFoundError extends BeastError {
  constructor(message = "The requested resource was not found.") {
    super({
      code: ERROR_CODES.RESOURCE_NOT_FOUND,
      message,
      statusCode: 404,
      retryable: false
    });
  }
}

export class ServiceUnavailableError extends BeastError {
  constructor(message = "The requested service is unavailable.") {
    super({
      code: ERROR_CODES.SERVICE_UNAVAILABLE,
      message,
      statusCode: 503,
      retryable: true
    });
  }
}

export class IntegrationError extends BeastError {
  constructor(message = "An integration operation failed.") {
    super({
      code: ERROR_CODES.INTEGRATION_FAILURE,
      message,
      statusCode: 502,
      retryable: true
    });
  }
}

export class DuplicateRequestError extends BeastError {
  constructor(message = "This request has already been processed.") {
    super({
      code: ERROR_CODES.DUPLICATE_REQUEST,
      message,
      statusCode: 409,
      retryable: false
    });
  }
}

export class RateLimitError extends BeastError {
  constructor(message = "Too many requests. Please try again later.") {
    super({
      code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      message,
      statusCode: 429,
      retryable: true
    });
  }
}

export class InternalError extends BeastError {
  constructor(message = "An unexpected platform error occurred.") {
    super({
      code: ERROR_CODES.INTERNAL_ERROR,
      message,
      statusCode: 500,
      retryable: false
    });
  }
}

/**
 * Converts unknown exceptions into safe platform errors.
 *
 * Known BeastError instances retain their original classification.
 * Unexpected exceptions receive a generic message so internal
 * implementation details are not disclosed to API consumers.
 */
export function normalizeError(error: unknown): BeastError {
  if (error instanceof BeastError) {
    return error;
  }

  return new InternalError();
}
