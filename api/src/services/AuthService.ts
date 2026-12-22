import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { getPool } from '../db/pool';
import { getRedisClient } from '../redis/client';
import { Config } from '../config';

export interface UserRecord {
  id: string;
  email: string;
  password_hash?: string | null;
  email_verified: boolean;
  plan: 'free' | 'unlimited';
  status: 'active' | 'suspended';
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export class AuthService {
  private config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  /**
   * Register a new user with email + password.
   * Returns the user record.
   */
  async register(email: string, password: string): Promise<UserRecord> {
    const pool = getPool();
    const password_hash = await bcrypt.hash(password, this.config.bcryptCost);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Insert user
      const { rows: userRows } = await client.query(
        `INSERT INTO users (email, password_hash)
         VALUES ($1, $2)
         RETURNING id, email, email_verified, plan, status, created_at`,
        [email.toLowerCase(), password_hash]
      );

      // Create email verification token
      const token = uuidv4();
      const token_hash = this.hashToken(token);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await client.query(
        `INSERT INTO email_verifications (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)`,
        [userRows[0].id, token_hash, expiresAt]
      );

      // Record registration IP for Sybil protection (if available)
      const sybilSecret = this.config.sybilIpHmacSecret;
      const ip = process.env.SYBIL_IP_OVERRIDE || 'unknown';
      // In production, use req.ip from the request context

      await client.query('COMMIT');

      // Send verification email (placeholder - call email service)
      console.log(`[Email] Verification token: ${token} (to be sent to ${email})`);

      return {
        id: userRows[0].id,
        email: userRows[0].email,
        email_verified: false,
        plan: userRows[0].plan,
        status: userRows[0].status,
        created_at: userRows[0].created_at.toISOString(),
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Verify user email with token.
   */
  async verifyEmail(token: string): Promise<boolean> {
    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const hashedToken = this.hashToken(token);
      const now = new Date();

      // Find and mark verification as used
      const { rows } = await client.query(
        `UPDATE email_verifications
         SET used_at = NOW()
         WHERE token_hash = $1
           AND used_at IS NULL
           AND expires_at > $2
         RETURNING user_id`,
        [hashedToken, now]
      );

      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return false;
      }

      const userId = rows[0].user_id;

      // Mark email as verified
      await client.query(
        `UPDATE users SET email_verified = TRUE WHERE id = $1`,
        [userId]
      );

      await client.query('COMMIT');
      return true;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Login user and return JWT tokens.
   */
  async login(email: string, password: string): Promise<AuthTokens> {
    const pool = getPool();
    const client = await pool.connect();
    try {
      const { rows } = await client.query(
        `SELECT id, password_hash, email_verified, status FROM users WHERE email = $1`,
        [email.toLowerCase()]
      );

      if (rows.length === 0) {
        throw new Error('Invalid credentials');
      }

      const user = rows[0];

      if (!user.password_hash) {
        throw new Error('Use OAuth login for this account');
      }

      if (user.status !== 'active') {
        throw new Error('Account is suspended');
      }

      if (!user.email_verified) {
        throw new Error('Email not verified');
      }

      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        throw new Error('Invalid credentials');
      }

      // Generate tokens
      const accessToken = this.generateAccessToken(user.id);
      const refreshToken = this.generateRefreshToken(user.id);

      // Store refresh token hash (bcrypt)
      const refreshTokenHash = this.hashRefreshToken(refreshToken);
      await client.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
        [user.id, refreshTokenHash]
      );

      return { access_token: accessToken, refresh_token: refreshToken };
    } catch (err) {
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Refresh tokens using a valid refresh token.
   * Rotates the refresh token.
   */
  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const hashedRefreshToken = this.hashRefreshToken(refreshToken);
      const now = new Date();

      const { rows } = await client.query(
        `SELECT id, user_id, revoked_at FROM refresh_tokens
         WHERE token_hash = $1 AND expires_at > $2`,
        [hashedRefreshToken, now]
      );

      if (rows.length === 0 || rows[0].revoked_at !== null) {
        throw new Error('Invalid refresh token');
      }

      const oldTokenId = rows[0].id;
      const userId = rows[0].user_id;

      // Revoke old token
      await client.query(
        `UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1`,
        [oldTokenId]
      );

      // Generate new tokens
      const accessToken = this.generateAccessToken(userId);
      const newRefreshToken = this.generateRefreshToken(userId);

      // Store new refresh token
      const newRefreshTokenHash = this.hashRefreshToken(newRefreshToken);
      await client.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
        [userId, newRefreshTokenHash]
      );

      await client.query('COMMIT');

      return { access_token: accessToken, refresh_token: newRefreshToken };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Logout user: revoke all refresh tokens for the session.
   */
  async logout(userId: string): Promise<void> {
    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query(
        `UPDATE refresh_tokens SET revoked_at = NOW()
         WHERE user_id = $1 AND revoked_at IS NULL`,
        [userId]
      );
    } finally {
      client.release();
    }
  }

  /**
   * Password reset request: generate token and send email.
   */
  async requestPasswordReset(email: string): Promise<void> {
    const pool = getPool();
    const client = await pool.connect();
    try {
      const { rows } = await client.query(
        `SELECT id FROM users WHERE email = $1`,
        [email.toLowerCase()]
      );

      if (rows.length === 0) {
        // Don't reveal if email exists
        return;
      }

      const userId = rows[0].id;
      const token = uuidv4();
      const tokenHash = this.hashToken(token);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await client.query(
        `INSERT INTO password_resets (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)`,
        [userId, tokenHash, expiresAt]
      );

      // Send reset email (placeholder)
      console.log(`[Email] Password reset token: ${token} (to be sent to ${email})`);
    } finally {
      client.release();
    }
  }

  /**
   * Confirm password reset with token.
   */
  async confirmPasswordReset(token: string, newPassword: string): Promise<boolean> {
    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const hashedToken = this.hashToken(token);
      const now = new Date();

      // Find and mark token as used
      const { rows } = await client.query(
        `UPDATE password_resets
         SET used_at = NOW()
         WHERE token_hash = $1 AND expires_at > $2
         RETURNING user_id`,
        [hashedToken, now]
      );

      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return false;
      }

      const userId = rows[0].user_id;
      const passwordHash = await bcrypt.hash(newPassword, this.config.bcryptCost);

      await client.query(
        `UPDATE users SET password_hash = $1 WHERE id = $2`,
        [passwordHash, userId]
      );

      // Invalidate all active sessions (logout)
      await client.query(
        `UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1`,
        [userId]
      );

      await client.query('COMMIT');
      return true;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // Private helpers

  private generateAccessToken(userId: string): string {
    const payload = { sub: userId, type: 'access' };
    const options: SignOptions = {
      expiresIn: this.config.jwtAccessTokenExpiresIn,
    };
    return jwt.sign(payload, this.config.jwtSecret, options);
  }

  private generateRefreshToken(userId: string): string {
    const payload = { sub: userId, type: 'refresh' };
    const options: SignOptions = {
      expiresIn: this.config.jwtRefreshTokenExpiresIn,
    };
    return jwt.sign(payload, this.config.jwtSecret, options);
  }

  private hashToken(token: string): string {
    // SHA-256 hash of the token
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private hashRefreshToken(token: string): string {
    // bcrypt hash of the refresh token (for secure comparison)
    return bcrypt.hashSync(token, 10);
  }
}
