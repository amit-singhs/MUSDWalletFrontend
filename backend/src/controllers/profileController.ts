import { Response } from 'express';
import { AuthRequest } from '../types';
import { query } from '../config/database';
import { ResponseHandler } from '../utils/response';
import logger from '../utils/logger';

export class ProfileController {
  /**
   * Update user profile
   */
  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const {
        display_name,
        dollar_name,
        phone,
        country_code,
        remittance_receive_frequency,
        current_receive_method,
        avatar_url,
        bio,
        preferred_language,
        timezone,
      } = req.body;

      // Update user table if basic info changed
      if (display_name !== undefined || dollar_name !== undefined || phone !== undefined) {
        await query(
          `UPDATE users
           SET display_name = COALESCE($1, display_name),
               dollar_name = COALESCE($2, dollar_name),
               phone = COALESCE($3, phone),
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $4`,
          [display_name, dollar_name, phone, req.userId]
        );
      }

      // Update profile table
      await query(
        `UPDATE user_profiles
         SET country_code = COALESCE($1, country_code),
             remittance_receive_frequency = COALESCE($2, remittance_receive_frequency),
             current_receive_method = COALESCE($3, current_receive_method),
             avatar_url = COALESCE($4, avatar_url),
             bio = COALESCE($5, bio),
             preferred_language = COALESCE($6, preferred_language),
             timezone = COALESCE($7, timezone),
             updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $8`,
        [
          country_code,
          remittance_receive_frequency,
          current_receive_method,
          avatar_url,
          bio,
          preferred_language,
          timezone,
          req.userId,
        ]
      );

      // Fetch updated profile
      const result = await query(
        `SELECT u.*, up.*
         FROM users u
         LEFT JOIN user_profiles up ON u.id = up.user_id
         WHERE u.id = $1`,
        [req.userId]
      );

      const user = result.rows[0];

      logger.info(`Profile updated for user: ${req.userId}`);

      ResponseHandler.success(res, {
        id: user.id,
        email: user.email,
        phone: user.phone,
        displayName: user.display_name,
        dollarName: user.dollar_name,
        profile: {
          countryCode: user.country_code,
          remittanceReceiveFrequency: user.remittance_receive_frequency,
          currentReceiveMethod: user.current_receive_method,
          avatarUrl: user.avatar_url,
          bio: user.bio,
          preferredLanguage: user.preferred_language,
          timezone: user.timezone,
        },
      }, 'Profile updated successfully');
    } catch (error) {
      logger.error('Update profile error:', error);
      ResponseHandler.error(res, 'Failed to update profile');
    }
  }

  /**
   * Complete onboarding stage 1
   */
  static async completeOnboardingStage1(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { onboarding_data } = req.body;

      await query(
        `UPDATE user_profiles
         SET onboarding_stage1_complete = true,
             onboarding_stage1_data = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $2`,
        [JSON.stringify(onboarding_data), req.userId]
      );

      logger.info(`Onboarding stage 1 completed for user: ${req.userId}`);

      ResponseHandler.success(res, {
        onboardingStage1Complete: true,
      }, 'Onboarding completed successfully');
    } catch (error) {
      logger.error('Complete onboarding error:', error);
      ResponseHandler.error(res, 'Failed to complete onboarding');
    }
  }

  /**
   * Update app mode (wallet/pos)
   */
  static async updateAppMode(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { app_mode } = req.body;

      if (!['wallet', 'pos'].includes(app_mode)) {
        ResponseHandler.badRequest(res, 'Invalid app mode');
        return;
      }

      await query(
        `UPDATE users
         SET app_mode = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [app_mode, req.userId]
      );

      logger.info(`App mode updated to ${app_mode} for user: ${req.userId}`);

      ResponseHandler.success(res, {
        appMode: app_mode,
      }, 'App mode updated successfully');
    } catch (error) {
      logger.error('Update app mode error:', error);
      ResponseHandler.error(res, 'Failed to update app mode');
    }
  }

  /**
   * Update display mode (beginner/advanced)
   */
  static async updateDisplayMode(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { display_mode } = req.body;

      if (!['beginner', 'advanced'].includes(display_mode)) {
        ResponseHandler.badRequest(res, 'Invalid display mode');
        return;
      }

      await query(
        `UPDATE users
         SET display_mode = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [display_mode, req.userId]
      );

      logger.info(`Display mode updated to ${display_mode} for user: ${req.userId}`);

      ResponseHandler.success(res, {
        displayMode: display_mode,
      }, 'Display mode updated successfully');
    } catch (error) {
      logger.error('Update display mode error:', error);
      ResponseHandler.error(res, 'Failed to update display mode');
    }
  }
}
