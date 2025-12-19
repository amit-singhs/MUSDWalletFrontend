import { Response } from 'express';
import { AuthRequest, QueryParams } from '../types';
import { query } from '../config/database';
import { ResponseHandler } from '../utils/response';
import logger from '../utils/logger';

export class RefundController {
  /**
   * Create refund request table if not exists
   */
  private static async ensureRefundTable(): Promise<void> {
    await query(`
      CREATE TABLE IF NOT EXISTS refund_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
        amount DECIMAL(20, 8) NOT NULL,
        reason TEXT,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed', 'cancelled')),
        type VARCHAR(20) DEFAULT 'async' CHECK (type IN ('async', 'sync')),
        approved_by UUID REFERENCES users(id),
        approved_at TIMESTAMP WITH TIME ZONE,
        completed_at TIMESTAMP WITH TIME ZONE,
        metadata JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await query(
      `CREATE INDEX IF NOT EXISTS idx_refund_requests_user_id ON refund_requests(user_id)`
    );
    await query(
      `CREATE INDEX IF NOT EXISTS idx_refund_requests_merchant_id ON refund_requests(merchant_id)`
    );
    await query(
      `CREATE INDEX IF NOT EXISTS idx_refund_requests_status ON refund_requests(status)`
    );
  }

  /**
   * Customer: Request a refund
   */
  static async requestRefund(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      await RefundController.ensureRefundTable();

      const { transaction_id, amount, reason, type = 'async' } = req.body;

      // Verify transaction belongs to user
      const txResult = await query(
        `SELECT t.*, u.id as user_id
         FROM transactions t
         JOIN wallets w ON t.wallet_id = w.id
         JOIN users u ON w.user_id = u.id
         WHERE t.id = $1 AND u.id = $2 AND t.type = 'payment'`,
        [transaction_id, req.userId]
      );

      if (txResult.rows.length === 0) {
        ResponseHandler.notFound(res, 'Transaction not found or not eligible for refund');
        return;
      }

      const transaction = txResult.rows[0];

      // Get merchant ID from transaction metadata
      const merchantId = transaction.metadata?.merchant_id;

      if (!merchantId) {
        ResponseHandler.badRequest(res, 'Unable to identify merchant for this transaction');
        return;
      }

      // Create refund request
      const result = await query(
        `INSERT INTO refund_requests (
          transaction_id, user_id, merchant_id, amount, reason, type, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'pending')
        RETURNING *`,
        [transaction_id, req.userId, merchantId, amount, reason || null, type]
      );

      logger.info(`Refund requested: ${result.rows[0].id} by user: ${req.userId}`);

      ResponseHandler.created(res, result.rows[0], 'Refund request created successfully');
    } catch (error) {
      logger.error('Request refund error:', error);
      ResponseHandler.error(res, 'Failed to create refund request');
    }
  }

  /**
   * Customer: Get refund requests
   */
  static async getCustomerRefunds(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { page = 1, limit = 20, status } = req.query as unknown as QueryParams & {
        status?: string;
      };
      const offset = (page - 1) * limit;

      let queryText = `
        SELECT rr.*, t.transaction_hash, t.to_address, m.business_name
        FROM refund_requests rr
        JOIN transactions t ON rr.transaction_id = t.id
        JOIN merchants m ON rr.merchant_id = m.id
        WHERE rr.user_id = $1
      `;
      const params: any[] = [req.userId];

      if (status) {
        params.push(status);
        queryText += ` AND rr.status = $${params.length}`;
      }

      queryText += ` ORDER BY rr.created_at DESC LIMIT $${params.length + 1} OFFSET $${
        params.length + 2
      }`;
      params.push(limit, offset);

      const result = await query(queryText, params);

      // Get total count
      const countResult = await query(
        'SELECT COUNT(*) FROM refund_requests WHERE user_id = $1',
        [req.userId]
      );
      const total = parseInt(countResult.rows[0].count, 10);

      ResponseHandler.paginated(
        res,
        result.rows,
        page,
        limit,
        total,
        'Refund requests retrieved successfully'
      );
    } catch (error) {
      logger.error('Get customer refunds error:', error);
      ResponseHandler.error(res, 'Failed to get refund requests');
    }
  }

  /**
   * Merchant: Get refund requests for merchant
   */
  static async getMerchantRefunds(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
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

      const { page = 1, limit = 20, status } = req.query as unknown as QueryParams & {
        status?: string;
      };
      const offset = (page - 1) * limit;

      let queryText = `
        SELECT rr.*, t.transaction_hash, t.amount as transaction_amount, u.email, u.display_name
        FROM refund_requests rr
        JOIN transactions t ON rr.transaction_id = t.id
        JOIN users u ON rr.user_id = u.id
        WHERE rr.merchant_id = $1
      `;
      const params: any[] = [merchantId];

      if (status) {
        params.push(status);
        queryText += ` AND rr.status = $${params.length}`;
      }

      queryText += ` ORDER BY rr.created_at DESC LIMIT $${params.length + 1} OFFSET $${
        params.length + 2
      }`;
      params.push(limit, offset);

      const result = await query(queryText, params);

      // Get total count
      const countResult = await query(
        'SELECT COUNT(*) FROM refund_requests WHERE merchant_id = $1',
        [merchantId]
      );
      const total = parseInt(countResult.rows[0].count, 10);

      ResponseHandler.paginated(
        res,
        result.rows,
        page,
        limit,
        total,
        'Merchant refund requests retrieved successfully'
      );
    } catch (error) {
      logger.error('Get merchant refunds error:', error);
      ResponseHandler.error(res, 'Failed to get refund requests');
    }
  }

  /**
   * Merchant: Approve or reject refund request
   */
  static async updateRefundStatus(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;
      const { status, rejection_reason } = req.body;

      if (!['approved', 'rejected'].includes(status)) {
        ResponseHandler.badRequest(res, 'Invalid status. Use "approved" or "rejected"');
        return;
      }

      // Verify merchant ownership
      const refundResult = await query(
        `SELECT rr.*, m.user_id as merchant_user_id
         FROM refund_requests rr
         JOIN merchants m ON rr.merchant_id = m.id
         WHERE rr.id = $1`,
        [id]
      );

      if (refundResult.rows.length === 0) {
        ResponseHandler.notFound(res, 'Refund request not found');
        return;
      }

      const refund = refundResult.rows[0];

      if (refund.merchant_user_id !== req.userId) {
        ResponseHandler.forbidden(res, 'Not authorized to update this refund request');
        return;
      }

      if (refund.status !== 'pending') {
        ResponseHandler.badRequest(res, 'Refund request already processed');
        return;
      }

      // Check staff badge permissions if approving
      if (status === 'approved') {
        const badgeResult = await query(
          'SELECT refund_limit FROM staff_badges WHERE user_id = $1 AND merchant_id = $2',
          [req.userId, refund.merchant_id]
        );

        if (badgeResult.rows.length > 0) {
          const refundLimit = parseFloat(badgeResult.rows[0].refund_limit);
          const requestAmount = parseFloat(refund.amount);

          if (requestAmount > refundLimit) {
            ResponseHandler.forbidden(
              res,
              `Refund amount exceeds your limit of $${refundLimit}`
            );
            return;
          }
        }
      }

      // Update refund status
      const updateResult = await query(
        `UPDATE refund_requests
         SET status = $1,
             approved_by = $2,
             approved_at = CURRENT_TIMESTAMP,
             metadata = COALESCE(metadata, '{}'::jsonb) || $3::jsonb,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $4
         RETURNING *`,
        [
          status,
          req.userId,
          JSON.stringify({ rejection_reason: rejection_reason || null }),
          id,
        ]
      );

      // If approved, initiate refund transaction
      if (status === 'approved') {
        // This would trigger the actual blockchain refund
        // For now, we'll just mark it as completed
        await query(
          `UPDATE refund_requests
           SET status = 'completed',
               completed_at = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [id]
        );
      }

      logger.info(
        `Refund ${status}: ${id} by user: ${req.userId}`
      );

      ResponseHandler.success(
        res,
        updateResult.rows[0],
        `Refund request ${status} successfully`
      );
    } catch (error) {
      logger.error('Update refund status error:', error);
      ResponseHandler.error(res, 'Failed to update refund status');
    }
  }

  /**
   * Get refund by ID
   */
  static async getRefundById(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;

      const result = await query(
        `SELECT rr.*, t.transaction_hash, m.business_name, u.display_name as customer_name
         FROM refund_requests rr
         JOIN transactions t ON rr.transaction_id = t.id
         JOIN merchants m ON rr.merchant_id = m.id
         JOIN users u ON rr.user_id = u.id
         WHERE rr.id = $1 AND (rr.user_id = $2 OR m.user_id = $2)`,
        [id, req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Refund request not found');
        return;
      }

      ResponseHandler.success(res, result.rows[0], 'Refund request retrieved successfully');
    } catch (error) {
      logger.error('Get refund by ID error:', error);
      ResponseHandler.error(res, 'Failed to get refund request');
    }
  }

  /**
   * Customer: Cancel refund request
   */
  static async cancelRefund(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;

      const result = await query(
        `UPDATE refund_requests
         SET status = 'cancelled',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND user_id = $2 AND status = 'pending'
         RETURNING *`,
        [id, req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(
          res,
          'Refund request not found or cannot be cancelled'
        );
        return;
      }

      logger.info(`Refund cancelled: ${id} by user: ${req.userId}`);

      ResponseHandler.success(res, result.rows[0], 'Refund request cancelled successfully');
    } catch (error) {
      logger.error('Cancel refund error:', error);
      ResponseHandler.error(res, 'Failed to cancel refund request');
    }
  }
}
