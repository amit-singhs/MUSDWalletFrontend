import { Pool, PoolClient, QueryResult } from 'pg';
import config from './index';
import logger from '../utils/logger';

// Create PostgreSQL connection pool
const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.user,
  password: config.database.password,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test database connection
pool.on('connect', () => {
  logger.info('Database connection established');
});

pool.on('error', (err) => {
  logger.error('Unexpected database error:', err);
  process.exit(-1);
});

// Database query helper
export const query = async (text: string, params?: any[]): Promise<QueryResult> => {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    logger.debug('Executed query', { text, duration, rows: result.rowCount });
    return result;
  } catch (error) {
    logger.error('Database query error:', { text, error });
    throw error;
  }
};

// Get a client from the pool for transactions
export const getClient = async (): Promise<PoolClient> => {
  const client = await pool.connect();
  return client;
};

// Initialize database (create tables if they don't exist)
export const initializeDatabase = async (): Promise<void> => {
  try {
    logger.info('Initializing database...');

    // Create users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(50),
        password_hash VARCHAR(255) NOT NULL,
        display_name VARCHAR(100),
        dollar_name VARCHAR(50),
        app_mode VARCHAR(20) DEFAULT 'wallet' CHECK (app_mode IN ('wallet', 'pos')),
        display_mode VARCHAR(20) DEFAULT 'beginner' CHECK (display_mode IN ('beginner', 'advanced')),
        is_verified BOOLEAN DEFAULT false,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create user_profiles table
    await query(`
      CREATE TABLE IF NOT EXISTS user_profiles (
        user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        country_code VARCHAR(10),
        remittance_receive_frequency VARCHAR(50),
        current_receive_method VARCHAR(100),
        onboarding_stage1_complete BOOLEAN DEFAULT false,
        onboarding_stage1_data JSONB,
        avatar_url TEXT,
        bio TEXT,
        preferred_language VARCHAR(10) DEFAULT 'en',
        timezone VARCHAR(50),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create wallets table
    await query(`
      CREATE TABLE IF NOT EXISTS wallets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        wallet_address VARCHAR(255) UNIQUE NOT NULL,
        wallet_type VARCHAR(20) DEFAULT 'main' CHECK (wallet_type IN ('main', 'collection_box')),
        balance DECIMAL(20, 8) DEFAULT 0,
        encrypted_seed TEXT,
        derivation_path VARCHAR(100),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create family_contacts table
    await query(`
      CREATE TABLE IF NOT EXISTS family_contacts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        relationship VARCHAR(100),
        email VARCHAR(255),
        phone VARCHAR(50),
        country_code VARCHAR(10),
        send_method VARCHAR(100),
        wallet_address VARCHAR(255),
        avatar_url TEXT,
        notes TEXT,
        is_favorite BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create user_settings table
    await query(`
      CREATE TABLE IF NOT EXISTS user_settings (
        user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        theme VARCHAR(20) DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system', 'bluedolla')),
        notifications_enabled BOOLEAN DEFAULT true,
        push_notifications BOOLEAN DEFAULT true,
        email_notifications BOOLEAN DEFAULT true,
        sms_notifications BOOLEAN DEFAULT false,
        biometric_enabled BOOLEAN DEFAULT false,
        pin_enabled BOOLEAN DEFAULT false,
        two_factor_enabled BOOLEAN DEFAULT false,
        language VARCHAR(10) DEFAULT 'en',
        currency_display VARCHAR(10) DEFAULT 'USD' CHECK (currency_display IN ('USD', 'BCH')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create transactions table
    await query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
        transaction_hash VARCHAR(255) UNIQUE NOT NULL,
        type VARCHAR(20) NOT NULL CHECK (type IN ('send', 'receive', 'payment', 'refund', 'stake', 'unstake', 'yield_claim')),
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
        amount DECIMAL(20, 8) NOT NULL,
        fee DECIMAL(20, 8) DEFAULT 0,
        from_address VARCHAR(255) NOT NULL,
        to_address VARCHAR(255) NOT NULL,
        block_height INTEGER,
        confirmations INTEGER DEFAULT 0,
        metadata JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        confirmed_at TIMESTAMP WITH TIME ZONE
      )
    `);

    // Create indexes for better query performance
    await query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_wallets_address ON wallets(wallet_address)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_family_contacts_user_id ON family_contacts(user_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_transactions_wallet_id ON transactions(wallet_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_transactions_hash ON transactions(transaction_hash)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status)`);

    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Database initialization error:', error);
    throw error;
  }
};

// Graceful shutdown
export const closeDatabase = async (): Promise<void> => {
  await pool.end();
  logger.info('Database connection pool closed');
};

export default pool;
