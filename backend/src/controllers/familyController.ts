import { Response } from 'express';
import { AuthRequest, QueryParams } from '../types';
import { query } from '../config/database';
import { ResponseHandler } from '../utils/response';
import logger from '../utils/logger';

export class FamilyController {
  /**
   * Get all family contacts for a user
   */
  static async getAllContacts(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { page = 1, limit = 50, search = '' } = req.query as unknown as QueryParams;
      const offset = (page - 1) * limit;

      let queryText = `
        SELECT * FROM family_contacts
        WHERE user_id = $1
      `;
      const params: any[] = [req.userId];

      // Add search filter
      if (search) {
        queryText += ` AND (name ILIKE $${params.length + 1} OR relationship ILIKE $${params.length + 1})`;
        params.push(`%${search}%`);
      }

      queryText += ` ORDER BY is_favorite DESC, name ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
      params.push(limit, offset);

      const result = await query(queryText, params);

      // Get total count
      const countResult = await query(
        `SELECT COUNT(*) FROM family_contacts WHERE user_id = $1`,
        [req.userId]
      );
      const total = parseInt(countResult.rows[0].count, 10);

      ResponseHandler.paginated(
        res,
        result.rows,
        page,
        limit,
        total,
        'Family contacts retrieved successfully'
      );
    } catch (error) {
      logger.error('Get family contacts error:', error);
      ResponseHandler.error(res, 'Failed to retrieve family contacts');
    }
  }

  /**
   * Get a single family contact
   */
  static async getContactById(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;

      const result = await query(
        'SELECT * FROM family_contacts WHERE id = $1 AND user_id = $2',
        [id, req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Family contact not found');
        return;
      }

      ResponseHandler.success(res, result.rows[0], 'Family contact retrieved successfully');
    } catch (error) {
      logger.error('Get family contact error:', error);
      ResponseHandler.error(res, 'Failed to retrieve family contact');
    }
  }

  /**
   * Create a new family contact
   */
  static async createContact(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const {
        name,
        relationship,
        email,
        phone,
        country_code,
        send_method,
        wallet_address,
        avatar_url,
        notes,
        is_favorite = false,
      } = req.body;

      const result = await query(
        `INSERT INTO family_contacts (
          user_id, name, relationship, email, phone, country_code,
          send_method, wallet_address, avatar_url, notes, is_favorite
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
        [
          req.userId,
          name,
          relationship || null,
          email || null,
          phone || null,
          country_code || null,
          send_method || null,
          wallet_address || null,
          avatar_url || null,
          notes || null,
          is_favorite,
        ]
      );

      logger.info(`Family contact created: ${name} for user: ${req.userId}`);

      ResponseHandler.created(res, result.rows[0], 'Family contact created successfully');
    } catch (error) {
      logger.error('Create family contact error:', error);
      ResponseHandler.error(res, 'Failed to create family contact');
    }
  }

  /**
   * Update a family contact
   */
  static async updateContact(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;
      const {
        name,
        relationship,
        email,
        phone,
        country_code,
        send_method,
        wallet_address,
        avatar_url,
        notes,
        is_favorite,
      } = req.body;

      // Check if contact exists and belongs to user
      const existingContact = await query(
        'SELECT id FROM family_contacts WHERE id = $1 AND user_id = $2',
        [id, req.userId]
      );

      if (existingContact.rows.length === 0) {
        ResponseHandler.notFound(res, 'Family contact not found');
        return;
      }

      const result = await query(
        `UPDATE family_contacts
         SET name = COALESCE($1, name),
             relationship = COALESCE($2, relationship),
             email = COALESCE($3, email),
             phone = COALESCE($4, phone),
             country_code = COALESCE($5, country_code),
             send_method = COALESCE($6, send_method),
             wallet_address = COALESCE($7, wallet_address),
             avatar_url = COALESCE($8, avatar_url),
             notes = COALESCE($9, notes),
             is_favorite = COALESCE($10, is_favorite),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $11 AND user_id = $12
         RETURNING *`,
        [
          name,
          relationship,
          email,
          phone,
          country_code,
          send_method,
          wallet_address,
          avatar_url,
          notes,
          is_favorite,
          id,
          req.userId,
        ]
      );

      logger.info(`Family contact updated: ${id} for user: ${req.userId}`);

      ResponseHandler.success(res, result.rows[0], 'Family contact updated successfully');
    } catch (error) {
      logger.error('Update family contact error:', error);
      ResponseHandler.error(res, 'Failed to update family contact');
    }
  }

  /**
   * Delete a family contact
   */
  static async deleteContact(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;

      const result = await query(
        'DELETE FROM family_contacts WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Family contact not found');
        return;
      }

      logger.info(`Family contact deleted: ${id} for user: ${req.userId}`);

      ResponseHandler.success(res, { id }, 'Family contact deleted successfully');
    } catch (error) {
      logger.error('Delete family contact error:', error);
      ResponseHandler.error(res, 'Failed to delete family contact');
    }
  }

  /**
   * Toggle favorite status
   */
  static async toggleFavorite(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;

      const result = await query(
        `UPDATE family_contacts
         SET is_favorite = NOT is_favorite,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [id, req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Family contact not found');
        return;
      }

      logger.info(`Family contact favorite toggled: ${id} for user: ${req.userId}`);

      ResponseHandler.success(res, result.rows[0], 'Favorite status updated successfully');
    } catch (error) {
      logger.error('Toggle favorite error:', error);
      ResponseHandler.error(res, 'Failed to update favorite status');
    }
  }
}
