import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest, RegisterData, LoginCredentials, TokenPayload } from '../types';
import { query } from '../config/database';
import { JWTUtil } from '../utils/jwt';
import { ResponseHandler } from '../utils/response';
import config from '../config';
import logger from '../utils/logger';

export class AuthController {
  /**
   * Register a new user
   */
  static async register(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password, phone, display_name, dollar_name }: RegisterData = req.body;

      // Check if user already exists
      const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);

      if (existingUser.rows.length > 0) {
        ResponseHandler.conflict(res, 'User with this email already exists');
        return;
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, config.bcrypt.rounds);

      // Create user
      const userResult = await query(
        `INSERT INTO users (email, password_hash, phone, display_name, dollar_name, app_mode, display_mode, is_verified, is_active)
         VALUES ($1, $2, $3, $4, $5, 'wallet', 'beginner', false, true)
         RETURNING id, email, phone, display_name, dollar_name, app_mode, display_mode, is_verified, created_at`,
        [email, passwordHash, phone || null, display_name || null, dollar_name || null]
      );

      const user = userResult.rows[0];

      // Create user profile
      await query(
        `INSERT INTO user_profiles (user_id, preferred_language, onboarding_stage1_complete)
         VALUES ($1, 'en', false)`,
        [user.id]
      );

      // Create default settings
      await query(
        `INSERT INTO user_settings (user_id, theme, notifications_enabled, push_notifications, language)
         VALUES ($1, 'system', true, true, 'en')`,
        [user.id]
      );

      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        appMode: user.app_mode,
      };

      const accessToken = JWTUtil.generateAccessToken(tokenPayload);
      const refreshToken = JWTUtil.generateRefreshToken(tokenPayload);

      logger.info(`User registered: ${email}`);

      ResponseHandler.created(res, {
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          displayName: user.display_name,
          dollarName: user.dollar_name,
          appMode: user.app_mode,
          displayMode: user.display_mode,
          isVerified: user.is_verified,
          createdAt: user.created_at,
        },
        accessToken,
        refreshToken,
      }, 'User registered successfully');
    } catch (error) {
      logger.error('Registration error:', error);
      ResponseHandler.error(res, 'Registration failed');
    }
  }

  /**
   * Login user
   */
  static async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password }: LoginCredentials = req.body;

      // Find user
      const userResult = await query(
        'SELECT * FROM users WHERE email = $1 AND is_active = true',
        [email]
      );

      if (userResult.rows.length === 0) {
        ResponseHandler.unauthorized(res, 'Invalid email or password');
        return;
      }

      const user = userResult.rows[0];

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);

      if (!isPasswordValid) {
        ResponseHandler.unauthorized(res, 'Invalid email or password');
        return;
      }

      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        appMode: user.app_mode,
      };

      const accessToken = JWTUtil.generateAccessToken(tokenPayload);
      const refreshToken = JWTUtil.generateRefreshToken(tokenPayload);

      logger.info(`User logged in: ${email}`);

      ResponseHandler.success(res, {
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          displayName: user.display_name,
          dollarName: user.dollar_name,
          appMode: user.app_mode,
          displayMode: user.display_mode,
          isVerified: user.is_verified,
          createdAt: user.created_at,
        },
        accessToken,
        refreshToken,
      }, 'Login successful');
    } catch (error) {
      logger.error('Login error:', error);
      ResponseHandler.error(res, 'Login failed');
    }
  }

  /**
   * Refresh access token
   */
  static async refreshToken(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        ResponseHandler.badRequest(res, 'Refresh token required');
        return;
      }

      // Verify refresh token
      const decoded = JWTUtil.verifyRefreshToken(refreshToken);

      // Generate new access token
      const tokenPayload: TokenPayload = {
        userId: decoded.userId,
        email: decoded.email,
        appMode: decoded.appMode,
      };

      const newAccessToken = JWTUtil.generateAccessToken(tokenPayload);

      ResponseHandler.success(res, {
        accessToken: newAccessToken,
      }, 'Token refreshed successfully');
    } catch (error) {
      logger.error('Token refresh error:', error);
      ResponseHandler.unauthorized(res, 'Invalid or expired refresh token');
    }
  }

  /**
   * Get current user profile
   */
  static async getCurrentUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const userResult = await query(
        `SELECT u.*, up.*, us.*
         FROM users u
         LEFT JOIN user_profiles up ON u.id = up.user_id
         LEFT JOIN user_settings us ON u.id = us.user_id
         WHERE u.id = $1`,
        [req.userId]
      );

      if (userResult.rows.length === 0) {
        ResponseHandler.notFound(res, 'User not found');
        return;
      }

      const user = userResult.rows[0];

      ResponseHandler.success(res, {
        id: user.id,
        email: user.email,
        phone: user.phone,
        displayName: user.display_name,
        dollarName: user.dollar_name,
        appMode: user.app_mode,
        displayMode: user.display_mode,
        isVerified: user.is_verified,
        profile: {
          countryCode: user.country_code,
          remittanceReceiveFrequency: user.remittance_receive_frequency,
          currentReceiveMethod: user.current_receive_method,
          onboardingStage1Complete: user.onboarding_stage1_complete,
          onboardingStage1Data: user.onboarding_stage1_data,
          avatarUrl: user.avatar_url,
          bio: user.bio,
          preferredLanguage: user.preferred_language,
          timezone: user.timezone,
        },
        settings: {
          theme: user.theme,
          notificationsEnabled: user.notifications_enabled,
          pushNotifications: user.push_notifications,
          emailNotifications: user.email_notifications,
          smsNotifications: user.sms_notifications,
          biometricEnabled: user.biometric_enabled,
          pinEnabled: user.pin_enabled,
          twoFactorEnabled: user.two_factor_enabled,
          language: user.language,
          currencyDisplay: user.currency_display,
        },
        createdAt: user.created_at,
      }, 'User profile retrieved successfully');
    } catch (error) {
      logger.error('Get current user error:', error);
      ResponseHandler.error(res, 'Failed to retrieve user profile');
    }
  }

  /**
   * Logout user (optional - mainly for token invalidation)
   */
  static async logout(req: AuthRequest, res: Response): Promise<void> {
    try {
      // In a stateless JWT system, logout is typically handled client-side
      // by removing the token. However, we can implement token blacklisting
      // using Redis if needed.

      logger.info(`User logged out: ${req.userId}`);
      ResponseHandler.success(res, null, 'Logged out successfully');
    } catch (error) {
      logger.error('Logout error:', error);
      ResponseHandler.error(res, 'Logout failed');
    }
  }
}
