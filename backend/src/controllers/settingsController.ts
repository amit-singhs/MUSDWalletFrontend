import { Response } from 'express';
import { AuthRequest } from '../types';
import { query } from '../config/database';
import { ResponseHandler } from '../utils/response';
import logger from '../utils/logger';

export class SettingsController {
  /**
   * Get user settings
   */
  static async getSettings(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const result = await query(
        'SELECT * FROM user_settings WHERE user_id = $1',
        [req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Settings not found');
        return;
      }

      ResponseHandler.success(res, result.rows[0], 'Settings retrieved successfully');
    } catch (error) {
      logger.error('Get settings error:', error);
      ResponseHandler.error(res, 'Failed to retrieve settings');
    }
  }

  /**
   * Update user settings
   */
  static async updateSettings(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const {
        theme,
        notifications_enabled,
        push_notifications,
        email_notifications,
        sms_notifications,
        biometric_enabled,
        pin_enabled,
        two_factor_enabled,
        language,
        currency_display,
      } = req.body;

      // Validate theme
      if (theme && !['light', 'dark', 'system', 'bluedolla'].includes(theme)) {
        ResponseHandler.badRequest(res, 'Invalid theme value');
        return;
      }

      // Validate currency display
      if (currency_display && !['USD', 'BCH'].includes(currency_display)) {
        ResponseHandler.badRequest(res, 'Invalid currency display value');
        return;
      }

      const result = await query(
        `UPDATE user_settings
         SET theme = COALESCE($1, theme),
             notifications_enabled = COALESCE($2, notifications_enabled),
             push_notifications = COALESCE($3, push_notifications),
             email_notifications = COALESCE($4, email_notifications),
             sms_notifications = COALESCE($5, sms_notifications),
             biometric_enabled = COALESCE($6, biometric_enabled),
             pin_enabled = COALESCE($7, pin_enabled),
             two_factor_enabled = COALESCE($8, two_factor_enabled),
             language = COALESCE($9, language),
             currency_display = COALESCE($10, currency_display),
             updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $11
         RETURNING *`,
        [
          theme,
          notifications_enabled,
          push_notifications,
          email_notifications,
          sms_notifications,
          biometric_enabled,
          pin_enabled,
          two_factor_enabled,
          language,
          currency_display,
          req.userId,
        ]
      );

      logger.info(`Settings updated for user: ${req.userId}`);

      ResponseHandler.success(res, result.rows[0], 'Settings updated successfully');
    } catch (error) {
      logger.error('Update settings error:', error);
      ResponseHandler.error(res, 'Failed to update settings');
    }
  }

  /**
   * Reset settings to default
   */
  static async resetSettings(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const result = await query(
        `UPDATE user_settings
         SET theme = 'system',
             notifications_enabled = true,
             push_notifications = true,
             email_notifications = true,
             sms_notifications = false,
             biometric_enabled = false,
             pin_enabled = false,
             two_factor_enabled = false,
             language = 'en',
             currency_display = 'USD',
             updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1
         RETURNING *`,
        [req.userId]
      );

      logger.info(`Settings reset to default for user: ${req.userId}`);

      ResponseHandler.success(res, result.rows[0], 'Settings reset successfully');
    } catch (error) {
      logger.error('Reset settings error:', error);
      ResponseHandler.error(res, 'Failed to reset settings');
    }
  }
}
