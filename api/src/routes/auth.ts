import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { AuthService } from '../services/AuthService';
import { loadConfig } from '../config';
import { authenticate } from '../middleware/authenticate';

const router = Router();
const config = loadConfig();
const authService = new AuthService(config);

// Register
router.post(
  '/auth/register',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'VALIDATION_ERROR', message: errors.array()[0].msg });
    }

    try {
      const { email, password } = req.body;
      const user = await authService.register(email, password);
      res.status(201).json({
        id: user.id,
        email: user.email,
        email_verified: user.email_verified,
        created_at: user.created_at,
      });
    } catch (err: any) {
      if (err.code === '23505') { // Duplicate email
        res.status(409).json({ error: 'EMAIL_EXISTS', message: 'Email already registered' });
      } else {
        next(err);
      }
    }
  }
);

// Verify email
router.post(
  '/auth/verify-email',
  body('token').isString(),
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'VALIDATION_ERROR', message: errors.array()[0].msg });
    }

    try {
      const { token } = req.body;
      const success = await authService.verifyEmail(token);
      if (success) {
        res.status(200).json({ message: 'Email verified successfully' });
      } else {
        res.status(400).json({ error: 'INVALID_TOKEN', message: 'Invalid or expired token' });
      }
    } catch (err) {
      next(err);
    }
  }
);

// Login
router.post(
  '/auth/login',
  body('email').isEmail().normalizeEmail(),
  body('password').isString(),
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'VALIDATION_ERROR', message: errors.array()[0].msg });
    }

    try {
      const { email, password } = req.body;
      const tokens = await authService.login(email, password);
      res.status(200).json(tokens);
    } catch (err: any) {
      if (err.message === 'Invalid credentials') {
        res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Wrong email or password' });
      } else if (err.message === 'Email not verified') {
        res.status(403).json({ error: 'EMAIL_NOT_VERIFIED', message: 'Please verify your email first' });
      } else if (err.message === 'Use OAuth login for this account') {
        res.status(403).json({ error: 'OAUTH_REQUIRED', message: 'Please use OAuth login' });
      } else if (err.message === 'Account is suspended') {
        res.status(403).json({ error: 'ACCOUNT_SUSPENDED', message: 'Account suspended' });
      } else {
        next(err);
      }
    }
  }
);

// Refresh tokens
router.post('/auth/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refresh_token } = req.body;
    if (!refresh_token) {
      return res.status(400).json({ error: 'MISSING_TOKEN', message: 'Refresh token required' });
    }
    const tokens = await authService.refreshTokens(refresh_token);
    res.status(200).json(tokens);
  } catch (err: any) {
    if (err.message === 'Invalid refresh token') {
      res.status(401).json({ error: 'INVALID_TOKEN', message: 'Invalid or expired refresh token' });
    } else {
      next(err);
    }
  }
});

// Logout
router.post('/auth/logout', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Not authenticated' });
    }
    await authService.logout(userId);
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
});

// Password reset request
router.post(
  '/auth/password-reset/request',
  body('email').isEmail().normalizeEmail(),
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'VALIDATION_ERROR', message: errors.array()[0].msg });
    }

    try {
      const { email } = req.body;
      await authService.requestPasswordReset(email);
      // Don't reveal if email exists
      res.status(200).json({ message: 'If the email exists, a reset link has been sent' });
    } catch (err) {
      next(err);
    }
  }
);

// Password reset confirm
router.post(
  '/auth/password-reset/confirm',
  body('token').isString(),
  body('password').isLength({ min: 8 }),
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'VALIDATION_ERROR', message: errors.array()[0].msg });
    }

    try {
      const { token, password } = req.body;
      const success = await authService.confirmPasswordReset(token, password);
      if (success) {
        res.status(200).json({ message: 'Password reset successfully' });
      } else {
        res.status(400).json({ error: 'INVALID_TOKEN', message: 'Invalid or expired token' });
      }
    } catch (err) {
      next(err);
    }
  }
);

export { router as authRouter };
