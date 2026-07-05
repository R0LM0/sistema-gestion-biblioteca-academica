import "server-only";

/**
 * Domain error carrying an HTTP status code.
 * Use this for expected failures that should map to a specific response.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}
