import { Response } from 'express';
import { AuthRequest } from '../types';
import { query } from '../config/database';
import { ResponseHandler } from '../utils/response';
import logger from '../utils/logger';

export class MerchantController {
  /**
   * Register a merchant account
   */
  static async registerMerchant(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const {
        business_name,
        business_type,
        tax_id,
        address,
        city,
        state,
        country,
        postal_code,
        phone,
        email,
        website,
      } = req.body;

      // Check if merchant already exists
      const existing = await query('SELECT id FROM merchants WHERE user_id = $1', [req.userId]);

      if (existing.rows.length > 0) {
        ResponseHandler.conflict(res, 'Merchant account already exists');
        return;
      }

      // Create merchant table if it doesn't exist
      await query(`
        CREATE TABLE IF NOT EXISTS merchants (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          business_name VARCHAR(255) NOT NULL,
          business_type VARCHAR(100),
          tax_id VARCHAR(100),
          address TEXT,
          city VARCHAR(100),
          state VARCHAR(100),
          country VARCHAR(100),
          postal_code VARCHAR(20),
          phone VARCHAR(50),
          email VARCHAR(255),
          website TEXT,
          logo_url TEXT,
          is_verified BOOLEAN DEFAULT false,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await query(`CREATE INDEX IF NOT EXISTS idx_merchants_user_id ON merchants(user_id)`);

      const result = await query(
        `INSERT INTO merchants (
          user_id, business_name, business_type, tax_id,
          address, city, state, country, postal_code,
          phone, email, website
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *`,
        [
          req.userId,
          business_name,
          business_type || null,
          tax_id || null,
          address || null,
          city || null,
          state || null,
          country || null,
          postal_code || null,
          phone || null,
          email || null,
          website || null,
        ]
      );

      // Update user app_mode to POS
      await query('UPDATE users SET app_mode = $1 WHERE id = $2', ['pos', req.userId]);

      logger.info(`Merchant registered: ${business_name} for user: ${req.userId}`);

      ResponseHandler.created(res, result.rows[0], 'Merchant account created successfully');
    } catch (error) {
      logger.error('Register merchant error:', error);
      ResponseHandler.error(res, 'Failed to register merchant');
    }
  }

  /**
   * Get merchant profile
   */
  static async getMerchantProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const result = await query('SELECT * FROM merchants WHERE user_id = $1', [req.userId]);

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Merchant account not found');
        return;
      }

      ResponseHandler.success(res, result.rows[0], 'Merchant profile retrieved successfully');
    } catch (error) {
      logger.error('Get merchant profile error:', error);
      ResponseHandler.error(res, 'Failed to get merchant profile');
    }
  }

  /**
   * Update merchant profile
   */
  static async updateMerchantProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const {
        business_name,
        business_type,
        tax_id,
        address,
        city,
        state,
        country,
        postal_code,
        phone,
        email,
        website,
        logo_url,
      } = req.body;

      const result = await query(
        `UPDATE merchants
         SET business_name = COALESCE($1, business_name),
             business_type = COALESCE($2, business_type),
             tax_id = COALESCE($3, tax_id),
             address = COALESCE($4, address),
             city = COALESCE($5, city),
             state = COALESCE($6, state),
             country = COALESCE($7, country),
             postal_code = COALESCE($8, postal_code),
             phone = COALESCE($9, phone),
             email = COALESCE($10, email),
             website = COALESCE($11, website),
             logo_url = COALESCE($12, logo_url),
             updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $13
         RETURNING *`,
        [
          business_name,
          business_type,
          tax_id,
          address,
          city,
          state,
          country,
          postal_code,
          phone,
          email,
          website,
          logo_url,
          req.userId,
        ]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Merchant account not found');
        return;
      }

      logger.info(`Merchant profile updated for user: ${req.userId}`);

      ResponseHandler.success(res, result.rows[0], 'Merchant profile updated successfully');
    } catch (error) {
      logger.error('Update merchant profile error:', error);
      ResponseHandler.error(res, 'Failed to update merchant profile');
    }
  }

  /**
   * Set staff badge for POS access control
   */
  static async setStaffBadge(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { badge_type } = req.body;

      if (!['employee', 'manager', 'owner'].includes(badge_type)) {
        ResponseHandler.badRequest(res, 'Invalid badge type');
        return;
      }

      // Get merchant ID
      const merchantResult = await query('SELECT id FROM merchants WHERE user_id = $1', [
        req.userId,
      ]);

      if (merchantResult.rows.length === 0) {
        ResponseHandler.notFound(res, 'Merchant account not found');
        return;
      }

      const merchantId = merchantResult.rows[0].id;

      // Create staff_badges table if it doesn't exist
      await query(`
        CREATE TABLE IF NOT EXISTS staff_badges (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          badge_type VARCHAR(20) NOT NULL CHECK (badge_type IN ('employee', 'manager', 'owner')),
          refund_limit DECIMAL(20, 8) DEFAULT 0,
          velocity_cooldown_blocks INTEGER DEFAULT 0,
          nft_token_id VARCHAR(255),
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await query(`CREATE INDEX IF NOT EXISTS idx_staff_badges_user_id ON staff_badges(user_id)`);
      await query(
        `CREATE INDEX IF NOT EXISTS idx_staff_badges_merchant_id ON staff_badges(merchant_id)`
      );

      // Set refund limits based on badge type
      let refundLimit = 0;
      let velocityCooldown = 0;

      switch (badge_type) {
        case 'employee':
          refundLimit = 50;
          velocityCooldown = 10;
          break;
        case 'manager':
          refundLimit = 500;
          velocityCooldown = 0;
          break;
        case 'owner':
          refundLimit = 999999999;
          velocityCooldown = 0;
          break;
      }

      // Check if badge already exists
      const existingBadge = await query(
        'SELECT id FROM staff_badges WHERE user_id = $1 AND merchant_id = $2',
        [req.userId, merchantId]
      );

      let result;

      if (existingBadge.rows.length > 0) {
        // Update existing badge
        result = await query(
          `UPDATE staff_badges
           SET badge_type = $1,
               refund_limit = $2,
               velocity_cooldown_blocks = $3,
               updated_at = CURRENT_TIMESTAMP
           WHERE user_id = $4 AND merchant_id = $5
           RETURNING *`,
          [badge_type, refundLimit, velocityCooldown, req.userId, merchantId]
        );
      } else {
        // Create new badge
        result = await query(
          `INSERT INTO staff_badges (
            merchant_id, user_id, badge_type, refund_limit, velocity_cooldown_blocks
          )
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *`,
          [merchantId, req.userId, badge_type, refundLimit, velocityCooldown]
        );
      }

      logger.info(`Staff badge set: ${badge_type} for user: ${req.userId}`);

      ResponseHandler.success(res, result.rows[0], 'Staff badge set successfully');
    } catch (error) {
      logger.error('Set staff badge error:', error);
      ResponseHandler.error(res, 'Failed to set staff badge');
    }
  }

  /**
   * Get staff badge
   */
  static async getStaffBadge(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const result = await query(
        `SELECT sb.*, m.business_name
         FROM staff_badges sb
         JOIN merchants m ON sb.merchant_id = m.id
         WHERE sb.user_id = $1 AND sb.is_active = true`,
        [req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Staff badge not found');
        return;
      }

      ResponseHandler.success(res, result.rows[0], 'Staff badge retrieved successfully');
    } catch (error) {
      logger.error('Get staff badge error:', error);
      ResponseHandler.error(res, 'Failed to get staff badge');
    }
  }
}
