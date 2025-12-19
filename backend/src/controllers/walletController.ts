import { Response } from 'express';
import { AuthRequest } from '../types';
import { WalletService } from '../services/walletService';
import { ResponseHandler } from '../utils/response';
import logger from '../utils/logger';

export class WalletController {
  /**
   * Create a new wallet for the authenticated user
   */
  static async createWallet(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { wallet_type = 'main' } = req.body;

      if (!['main', 'collection_box'].includes(wallet_type)) {
        ResponseHandler.badRequest(res, 'Invalid wallet type');
        return;
      }

      const result = await WalletService.createWallet(req.userId, wallet_type);

      logger.info(`Wallet created for user: ${req.userId}`);

      // WARNING: Mnemonic is returned only once during creation
      // User must save it securely - it won't be shown again
      ResponseHandler.created(
        res,
        {
          walletId: result.walletId,
          address: result.address,
          mnemonic: result.mnemonic,
          derivationPath: result.derivationPath,
          warning: 'Save your mnemonic securely! It cannot be recovered if lost.',
        },
        'Wallet created successfully'
      );
    } catch (error: any) {
      logger.error('Create wallet error:', error);
      ResponseHandler.error(res, error.message || 'Failed to create wallet');
    }
  }

  /**
   * Import an existing wallet from mnemonic
   */
  static async importWallet(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { mnemonic, wallet_type = 'main' } = req.body;

      if (!mnemonic) {
        ResponseHandler.badRequest(res, 'Mnemonic is required');
        return;
      }

      if (!['main', 'collection_box'].includes(wallet_type)) {
        ResponseHandler.badRequest(res, 'Invalid wallet type');
        return;
      }

      const result = await WalletService.importWallet(req.userId, mnemonic, wallet_type);

      logger.info(`Wallet imported for user: ${req.userId}`);

      ResponseHandler.created(
        res,
        {
          walletId: result.walletId,
          address: result.address,
          derivationPath: result.derivationPath,
        },
        'Wallet imported successfully'
      );
    } catch (error: any) {
      logger.error('Import wallet error:', error);
      ResponseHandler.error(res, error.message || 'Failed to import wallet');
    }
  }

  /**
   * Get all wallets for the authenticated user
   */
  static async getUserWallets(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const wallets = await WalletService.getUserWallets(req.userId);

      ResponseHandler.success(res, wallets, 'Wallets retrieved successfully');
    } catch (error: any) {
      logger.error('Get user wallets error:', error);
      ResponseHandler.error(res, error.message || 'Failed to get wallets');
    }
  }

  /**
   * Get wallet balance
   */
  static async getWalletBalance(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { id } = req.params;

      const balance = await WalletService.getWalletBalance(id, req.userId);

      ResponseHandler.success(res, balance, 'Balance retrieved successfully');
    } catch (error: any) {
      logger.error('Get wallet balance error:', error);
      ResponseHandler.error(res, error.message || 'Failed to get balance');
    }
  }

  /**
   * Send BCH transaction
   */
  static async sendTransaction(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { wallet_id, to_address, amount, unit = 'sat' } = req.body;

      if (!wallet_id || !to_address || !amount) {
        ResponseHandler.badRequest(res, 'wallet_id, to_address, and amount are required');
        return;
      }

      if (!['bch', 'sat'].includes(unit)) {
        ResponseHandler.badRequest(res, 'Invalid unit. Use "bch" or "sat"');
        return;
      }

      const txId = await WalletService.sendTransaction({
        fromWalletId: wallet_id,
        toAddress: to_address,
        amount: parseFloat(amount),
        unit: unit as 'bch' | 'sat',
      });

      ResponseHandler.success(
        res,
        {
          transactionHash: txId,
          status: 'pending',
          message: 'Transaction broadcast to network',
        },
        'Transaction sent successfully'
      );
    } catch (error: any) {
      logger.error('Send transaction error:', error);
      ResponseHandler.error(res, error.message || 'Failed to send transaction');
    }
  }

  /**
   * Generate payment request (QR code data)
   */
  static async generatePaymentRequest(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.userId) {
        ResponseHandler.unauthorized(res, 'User not authenticated');
        return;
      }

      const { wallet_id, amount, description } = req.body;

      if (!wallet_id || !amount) {
        ResponseHandler.badRequest(res, 'wallet_id and amount are required');
        return;
      }

      const paymentRequest = await WalletService.generatePaymentRequest(
        wallet_id,
        parseFloat(amount),
        description
      );

      ResponseHandler.success(res, paymentRequest, 'Payment request generated successfully');
    } catch (error: any) {
      logger.error('Generate payment request error:', error);
      ResponseHandler.error(res, error.message || 'Failed to generate payment request');
    }
  }
}
