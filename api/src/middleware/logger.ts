import { Request, Response, NextFunction } from 'express';
import { RequestHandler } from 'express';

/**
 * Non-sensitive request logging middleware.
 * Does NOT log: passwords, tokens, email bodies, or any user PII.
 * Logs: timestamp, method, path, status, duration, IP (for rate limiting), user-agent.
 */
export const logRequests: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  const userAgent = req.get('user-agent') || '';
  const startTime = Date.now();

  // Log only safe, non-PII fields
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent,
      requestId: req.id || 'none',
    })
  );

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: duration,
      })
    );
  });

  next();
};
