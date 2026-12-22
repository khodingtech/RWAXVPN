import { Request, Response, NextFunction } from 'express';

export interface ErrorWithStatus extends Error {
  status?: number;
  code?: string;
}

/**
 * Centralized error handler.
 * Logs errors to console (no user data) and returns structured error responses.
 */
export const errorHandler = (
  err: ErrorWithStatus,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'An unexpected error occurred';

  // Log error details (excluding user data)
  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      error: {
        name: err.name,
        code,
        message,
        stack: err.stack,
      },
      path: req.path,
      method: req.method,
    })
  );

  res.status(status).json({
    error: code,
    message,
  });
};
