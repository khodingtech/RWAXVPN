import { Request, Response, NextFunction } from 'express';
import jwt, { VerifyErrors } from 'jsonwebtoken';
import { Config } from '../config';

export interface UserPayload {
  sub: string;
  type: 'access' | 'refresh';
}

export interface AuthRequest extends Request {
  user?: UserPayload;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const config: Config = (req as any).app?.config || require('../config').loadConfig();
  
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'MISSING_TOKEN', message: 'Authorization header required' });
  }

  const token = authHeader.substring(7);
  
  jwt.verify(token, config.jwtSecret, (err: VerifyErrors | null, decoded: any) => {
    if (err || !decoded || decoded.type !== 'access') {
      return res.status(401).json({ error: 'INVALID_TOKEN', message: 'Invalid or expired access token' });
    }

    req.user = decoded as UserPayload;
    next();
  });
}
