import { Wallet, TestNetWallet, RegTestWallet } from 'mainnet-js';
import { query } from '../config/database';
import logger from '../utils/logger';
import config from '../config';
import crypto from 'crypto';

export interface WalletCreationResult {
  walletId: string;
  address: string;
  mnemonic: string;
  derivationPath: string;
}

export interface WalletBalance {
  bch: string;
  sat: string;
  usd: string;
}

export interface SendTransactionParams {
  fromWalletId: string;
  toAddress: string;
  amount: number;
  unit: 'bch' | 'sat';
}

export class WalletService {
  /**
   * Create a new HD wallet for a user
   */
  static async createWallet(
    userId: string,
    walletType: 'main' | 'collection_box' = 'main'
  ): Promise<WalletCreationResult> {
    try {
      // Generate a new wallet based on network configuration
      let wallet: Wallet;

      switch (config.bch.network) {
        case 'testnet':
          wallet = await TestNetWallet.newRandom();
          break;
        case 'regtest':
          wallet = await RegTestWallet.newRandom();
          break;
        default:
          wallet = await Wallet.newRandom();
      }

      const mnemonic = wallet.mnemonic || '';
      const address = wallet.getDepositAddress();
      const derivationPath = wallet.derivationPath || "m/44'/0'/0'/0/0";

      // Encrypt the mnemonic before storing (basic encryption - use proper key management in production)
      const encryptedSeed = this.encryptSeed(mnemonic);

      // Store wallet in database
      const result = await query(
        `INSERT INTO wallets (user_id, wallet_address, wallet_type, balance, encrypted_seed, derivation_path)
         VALUES ($1, $2, $3, 0, $4, $5)
         RETURNING id, wallet_address, wallet_type, derivation_path`,
        [userId, address, walletType, encryptedSeed, derivationPath]
      );

      const walletRecord = result.rows[0];

      logger.info(`Wallet created for user ${userId}: ${address}`);

      return {
        walletId: walletRecord.id,
        address: walletRecord.wallet_address,
        mnemonic, // Return to user ONCE for backup
        derivationPath: walletRecord.derivation_path,
      };
    } catch (error) {
      logger.error('Wallet creation error:', error);
      throw new Error('Failed to create wallet');
    }
  }

  /**
   * Import wallet from mnemonic
   */
  static async importWallet(
    userId: string,
    mnemonic: string,
    walletType: 'main' | 'collection_box' = 'main'
  ): Promise<WalletCreationResult> {
    try {
      // Restore wallet from mnemonic
      let wallet: Wallet;

      switch (config.bch.network) {
        case 'testnet':
          wallet = await TestNetWallet.fromSeed(mnemonic);
          break;
        case 'regtest':
          wallet = await RegTestWallet.fromSeed(mnemonic);
          break;
        default:
          wallet = await Wallet.fromSeed(mnemonic);
      }

      const address = wallet.getDepositAddress();
      const derivationPath = wallet.derivationPath || "m/44'/0'/0'/0/0";

      // Check if wallet already exists
      const existing = await query(
        'SELECT id FROM wallets WHERE wallet_address = $1',
        [address]
      );

      if (existing.rows.length > 0) {
        throw new Error('Wallet already exists');
      }

      // Encrypt and store
      const encryptedSeed = this.encryptSeed(mnemonic);

      const result = await query(
        `INSERT INTO wallets (user_id, wallet_address, wallet_type, balance, encrypted_seed, derivation_path)
         VALUES ($1, $2, $3, 0, $4, $5)
         RETURNING id, wallet_address, wallet_type, derivation_path`,
        [userId, address, walletType, encryptedSeed, derivationPath]
      );

      const walletRecord = result.rows[0];

      logger.info(`Wallet imported for user ${userId}: ${address}`);

      return {
        walletId: walletRecord.id,
        address: walletRecord.wallet_address,
        mnemonic,
        derivationPath: walletRecord.derivation_path,
      };
    } catch (error) {
      logger.error('Wallet import error:', error);
      throw error;
    }
  }

  /**
   * Get wallet balance from blockchain
   */
  static async getWalletBalance(walletId: string, userId: string): Promise<WalletBalance> {
    try {
      // Get wallet from database
      const walletResult = await query(
        'SELECT wallet_address, encrypted_seed FROM wallets WHERE id = $1 AND user_id = $2',
        [walletId, userId]
      );

      if (walletResult.rows.length === 0) {
        throw new Error('Wallet not found');
      }

      const { wallet_address } = walletResult.rows[0];

      // Get balance from blockchain
      let wallet: Wallet;

      switch (config.bch.network) {
        case 'testnet':
          wallet = await TestNetWallet.watchOnly(wallet_address);
          break;
        case 'regtest':
          wallet = await RegTestWallet.watchOnly(wallet_address);
          break;
        default:
          wallet = await Wallet.watchOnly(wallet_address);
      }

      const balance = await wallet.getBalance();

      // Update balance in database
      await query(
        'UPDATE wallets SET balance = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [balance.bch, walletId]
      );

      // Convert to USD (simplified - you'd want real exchange rate API)
      const usdValue = parseFloat(balance.bch.toString()) * 300; // Example: $300 per BCH

      return {
        bch: balance.bch.toString(),
        sat: balance.sat.toString(),
        usd: usdValue.toFixed(2),
      };
    } catch (error) {
      logger.error('Get wallet balance error:', error);
      throw new Error('Failed to get wallet balance');
    }
  }

  /**
   * Send BCH transaction
   */
  static async sendTransaction(params: SendTransactionParams): Promise<string> {
    try {
      const { fromWalletId, toAddress, amount, unit } = params;

      // Get wallet from database
      const walletResult = await query(
        'SELECT user_id, wallet_address, encrypted_seed FROM wallets WHERE id = $1',
        [fromWalletId]
      );

      if (walletResult.rows.length === 0) {
        throw new Error('Wallet not found');
      }

      const { user_id, wallet_address, encrypted_seed } = walletResult.rows[0];

      // Decrypt seed
      const mnemonic = this.decryptSeed(encrypted_seed);

      // Restore wallet
      let wallet: Wallet;

      switch (config.bch.network) {
        case 'testnet':
          wallet = await TestNetWallet.fromSeed(mnemonic);
          break;
        case 'regtest':
          wallet = await RegTestWallet.fromSeed(mnemonic);
          break;
        default:
          wallet = await Wallet.fromSeed(mnemonic);
      }

      // Send transaction
      const response = await wallet.send([
        {
          cashaddr: toAddress,
          value: amount,
          unit: unit,
        },
      ]);

      const txId = response.txId || '';

      // Record transaction in database
      await query(
        `INSERT INTO transactions (
          user_id, wallet_id, transaction_hash, type, status,
          amount, fee, from_address, to_address, confirmations
        )
        VALUES ($1, $2, $3, 'send', 'pending', $4, 0, $5, $6, 0)`,
        [user_id, fromWalletId, txId, amount, wallet_address, toAddress]
      );

      logger.info(`Transaction sent: ${txId}`);

      return txId;
    } catch (error) {
      logger.error('Send transaction error:', error);
      throw new Error('Failed to send transaction');
    }
  }

  /**
   * Get user wallets
   */
  static async getUserWallets(userId: string) {
    try {
      const result = await query(
        `SELECT id, wallet_address, wallet_type, balance, is_active, created_at
         FROM wallets
         WHERE user_id = $1 AND is_active = true
         ORDER BY created_at ASC`,
        [userId]
      );

      return result.rows;
    } catch (error) {
      logger.error('Get user wallets error:', error);
      throw new Error('Failed to get user wallets');
    }
  }

  /**
   * Generate payment QR data
   */
  static async generatePaymentRequest(
    walletId: string,
    amount: number,
    description?: string
  ): Promise<any> {
    try {
      const walletResult = await query(
        'SELECT wallet_address FROM wallets WHERE id = $1',
        [walletId]
      );

      if (walletResult.rows.length === 0) {
        throw new Error('Wallet not found');
      }

      const { wallet_address } = walletResult.rows[0];

      // Create payment URI (BIP21 format)
      const paymentUri = `bitcoincash:${wallet_address}?amount=${amount}${
        description ? `&message=${encodeURIComponent(description)}` : ''
      }`;

      return {
        address: wallet_address,
        amount,
        description,
        paymentUri,
        qrData: paymentUri,
      };
    } catch (error) {
      logger.error('Generate payment request error:', error);
      throw new Error('Failed to generate payment request');
    }
  }

  /**
   * Encrypt seed phrase (basic encryption - use proper key management in production)
   */
  private static encryptSeed(seed: string): string {
    const algorithm = 'aes-256-cbc';
    const key = crypto.scryptSync(config.jwt.secret, 'salt', 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, key, iv);

    let encrypted = cipher.update(seed, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return iv.toString('hex') + ':' + encrypted;
  }

  /**
   * Decrypt seed phrase
   */
  private static decryptSeed(encryptedSeed: string): string {
    const algorithm = 'aes-256-cbc';
    const key = crypto.scryptSync(config.jwt.secret, 'salt', 32);

    const parts = encryptedSeed.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];

    const decipher = crypto.createDecipheriv(algorithm, key, iv);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Monitor transaction confirmations
   */
  static async updateTransactionStatus(txHash: string): Promise<void> {
    try {
      // This would be called by a background worker
      // For now, it's a placeholder for the monitoring logic

      // Get transaction from database
      const txResult = await query(
        'SELECT id, wallet_id FROM transactions WHERE transaction_hash = $1',
        [txHash]
      );

      if (txResult.rows.length === 0) {
        return;
      }

      // In production, you'd query the blockchain for confirmations
      // For now, we'll just mark as confirmed after some time
      await query(
        `UPDATE transactions
         SET status = 'confirmed',
             confirmations = 6,
             confirmed_at = CURRENT_TIMESTAMP
         WHERE transaction_hash = $1`,
        [txHash]
      );

      logger.info(`Transaction confirmed: ${txHash}`);
    } catch (error) {
      logger.error('Update transaction status error:', error);
    }
  }
}
