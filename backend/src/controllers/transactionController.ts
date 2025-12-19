import { Response } from 'express';
import { AuthRequest, TransactionQueryParams } from '../types';
import { query } from '../config/database';
import { ResponseHandler } from '../utils/response';
import logger from '../utils/logger';

export class TransactionController {
  /**
   * Get all transactions for a user
   */
  static async getAllTransactions(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const {
        page = 1,
        limit = 20,
        type,
        status,
        from_date,
        to_date,
        sort = 'created_at',
        order = 'desc',
      } = req.query as unknown as TransactionQueryParams;

      const offset = (page - 1) * limit;

      let queryText = `
        SELECT t.*, w.wallet_address, w.wallet_type
        FROM transactions t
        LEFT JOIN wallets w ON t.wallet_id = w.id
        WHERE t.user_id = $1
      `;
      const params: any[] = [req.userId];

      // Add filters
      if (type) {
        params.push(type);
        queryText += ` AND t.type = $${params.length}`;
      }

      if (status) {
        params.push(status);
        queryText += ` AND t.status = $${params.length}`;
      }

      if (from_date) {
        params.push(from_date);
        queryText += ` AND t.created_at >= $${params.length}`;
      }

      if (to_date) {
        params.push(to_date);
        queryText += ` AND t.created_at <= $${params.length}`;
      }

      // Add sorting
      const validSortFields = ['created_at', 'amount', 'confirmations'];
      const sortField = validSortFields.includes(sort) ? sort : 'created_at';
      const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
      queryText += ` ORDER BY t.${sortField} ${sortOrder}`;

      // Add pagination
      params.push(limit, offset);
      queryText += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

      const result = await query(queryText, params);

      // Get total count
      let countQueryText = 'SELECT COUNT(*) FROM transactions WHERE user_id = $1';
      const countParams: any[] = [req.userId];

      if (type) {
        countParams.push(type);
        countQueryText += ` AND type = $${countParams.length}`;
      }

      if (status) {
        countParams.push(status);
        countQueryText += ` AND status = $${countParams.length}`;
      }

      const countResult = await query(countQueryText, countParams);
      const total = parseInt(countResult.rows[0].count, 10);

      ResponseHandler.paginated(
        res,
        result.rows,
        page,
        limit,
        total,
        'Transactions retrieved successfully'
      );
    } catch (error) {
      logger.error('Get transactions error:', error);
      ResponseHandler.error(res, 'Failed to retrieve transactions');
    }
  }

  /**
   * Get a single transaction by ID
   */
  static async getTransactionById(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;

      const result = await query(
        `SELECT t.*, w.wallet_address, w.wallet_type
         FROM transactions t
         LEFT JOIN wallets w ON t.wallet_id = w.id
         WHERE t.id = $1 AND t.user_id = $2`,
        [id, req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Transaction not found');
        return;
      }

      ResponseHandler.success(res, result.rows[0], 'Transaction retrieved successfully');
    } catch (error) {
      logger.error('Get transaction error:', error);
      ResponseHandler.error(res, 'Failed to retrieve transaction');
    }
  }

  /**
   * Get transaction by hash
   */
  static async getTransactionByHash(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { hash } = req.params;

      const result = await query(
        `SELECT t.*, w.wallet_address, w.wallet_type
         FROM transactions t
         LEFT JOIN wallets w ON t.wallet_id = w.id
         WHERE t.transaction_hash = $1 AND t.user_id = $2`,
        [hash, req.userId]
      );

      if (result.rows.length === 0) {
        ResponseHandler.notFound(res, 'Transaction not found');
        return;
      }

      ResponseHandler.success(res, result.rows[0], 'Transaction retrieved successfully');
    } catch (error) {
      logger.error('Get transaction by hash error:', error);
      ResponseHandler.error(res, 'Failed to retrieve transaction');
    }
  }

  /**
   * Get transaction statistics
   */
  static async getTransactionStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { period = '30d' } = req.query;

      let dateFilter = '';
      switch (period) {
        case '7d':
          dateFilter = "AND created_at >= NOW() - INTERVAL '7 days'";
          break;
        case '30d':
          dateFilter = "AND created_at >= NOW() - INTERVAL '30 days'";
          break;
        case '90d':
          dateFilter = "AND created_at >= NOW() - INTERVAL '90 days'";
          break;
        case '1y':
          dateFilter = "AND created_at >= NOW() - INTERVAL '1 year'";
          break;
        default:
          dateFilter = "AND created_at >= NOW() - INTERVAL '30 days'";
      }

      // Get aggregated statistics
      const statsResult = await query(
        `SELECT
           COUNT(*) as total_transactions,
           COUNT(CASE WHEN type = 'send' THEN 1 END) as total_sent_count,
           COUNT(CASE WHEN type = 'receive' THEN 1 END) as total_received_count,
           COALESCE(SUM(CASE WHEN type = 'send' THEN amount ELSE 0 END), 0) as total_sent_amount,
           COALESCE(SUM(CASE WHEN type = 'receive' THEN amount ELSE 0 END), 0) as total_received_amount,
           COALESCE(SUM(fee), 0) as total_fees
         FROM transactions
         WHERE user_id = $1 AND status = 'confirmed' ${dateFilter}`,
        [req.userId]
      );

      ResponseHandler.success(res, statsResult.rows[0], 'Transaction statistics retrieved successfully');
    } catch (error) {
      logger.error('Get transaction stats error:', error);
      ResponseHandler.error(res, 'Failed to retrieve transaction statistics');
    }
  }

  /**
   * Create a transaction record (used by wallet service after blockchain tx)
   */
  static async createTransaction(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const {
        wallet_id,
        transaction_hash,
        type,
        amount,
        fee = 0,
        from_address,
        to_address,
        metadata,
      } = req.body;

      // Verify wallet belongs to user
      const walletResult = await query(
        'SELECT id FROM wallets WHERE id = $1 AND user_id = $2',
        [wallet_id, req.userId]
      );

      if (walletResult.rows.length === 0) {
        ResponseHandler.notFound(res, 'Wallet not found');
        return;
      }

      const result = await query(
        `INSERT INTO transactions (
          user_id, wallet_id, transaction_hash, type, status,
          amount, fee, from_address, to_address, metadata, confirmations
        )
        VALUES ($1, $2, $3, $4, 'pending', $5, $6, $7, $8, $9, 0)
        RETURNING *`,
        [
          req.userId,
          wallet_id,
          transaction_hash,
          type,
          amount,
          fee,
          from_address,
          to_address,
          metadata ? JSON.stringify(metadata) : null,
        ]
      );

      logger.info(`Transaction created: ${transaction_hash} for user: ${req.userId}`);

      ResponseHandler.created(res, result.rows[0], 'Transaction created successfully');
    } catch (error) {
      logger.error('Create transaction error:', error);
      ResponseHandler.error(res, 'Failed to create transaction');
    }
  }
}
