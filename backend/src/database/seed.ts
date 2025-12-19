import bcrypt from 'bcryptjs';
import { query, initializeDatabase, closeDatabase } from '../config/database';
import logger from '../utils/logger';
import config from '../config';

async function seed() {
  try {
    logger.info('Starting database seeding...');

    // Initialize database
    await initializeDatabase();

    // Create test users
    const passwordHash = await bcrypt.hash('TestPass123!', config.bcrypt.rounds);

    // Customer user
    const customerResult = await query(
      `INSERT INTO users (email, password_hash, display_name, dollar_name, app_mode, display_mode, is_verified, is_active)
       VALUES ($1, $2, $3, $4, 'wallet', 'beginner', true, true)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['customer@test.com', passwordHash, 'Test Customer', 'testcustomer']
    );

    if (customerResult.rows.length > 0) {
      const customerId = customerResult.rows[0].id;
      logger.info(`Customer user created: ${customerId}`);

      // Create profile for customer
      await query(
        `INSERT INTO user_profiles (user_id, preferred_language, onboarding_stage1_complete, country_code)
         VALUES ($1, 'en', true, 'US')
         ON CONFLICT (user_id) DO NOTHING`,
        [customerId]
      );

      // Create settings for customer
      await query(
        `INSERT INTO user_settings (user_id)
         VALUES ($1)
         ON CONFLICT (user_id) DO NOTHING`,
        [customerId]
      );

      // Create family contacts for customer
      await query(
        `INSERT INTO family_contacts (user_id, name, relationship, email, phone, country_code, is_favorite)
         VALUES
         ($1, 'Mom', 'Mother', 'mom@test.com', '+1234567890', 'US', true),
         ($1, 'Brother', 'Sibling', 'brother@test.com', '+1234567891', 'US', false)
         ON CONFLICT DO NOTHING`,
        [customerId]
      );
    }

    // Merchant user
    const merchantResult = await query(
      `INSERT INTO users (email, password_hash, display_name, dollar_name, app_mode, display_mode, is_verified, is_active)
       VALUES ($1, $2, $3, $4, 'pos', 'advanced', true, true)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['merchant@test.com', passwordHash, 'Test Merchant', 'testmerchant']
    );

    if (merchantResult.rows.length > 0) {
      const merchantUserId = merchantResult.rows[0].id;
      logger.info(`Merchant user created: ${merchantUserId}`);

      // Create profile for merchant
      await query(
        `INSERT INTO user_profiles (user_id, preferred_language, onboarding_stage1_complete)
         VALUES ($1, 'en', true)
         ON CONFLICT (user_id) DO NOTHING`,
        [merchantUserId]
      );

      // Create settings for merchant
      await query(
        `INSERT INTO user_settings (user_id)
         VALUES ($1)
         ON CONFLICT (user_id) DO NOTHING`,
        [merchantUserId]
      );

      // Check if merchants table exists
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

      // Create merchant profile
      const merchantProfileResult = await query(
        `INSERT INTO merchants (user_id, business_name, business_type, city, country, phone, email, is_verified)
         VALUES ($1, 'Test Coffee Shop', 'Cafe', 'San Francisco', 'USA', '+1234567890', 'merchant@test.com', true)
         ON CONFLICT DO NOTHING
         RETURNING id`,
        [merchantUserId]
      );

      if (merchantProfileResult.rows.length > 0) {
        const merchantId = merchantProfileResult.rows[0].id;
        logger.info(`Merchant profile created: ${merchantId}`);

        // Create staff_badges table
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

        // Create owner badge for merchant
        await query(
          `INSERT INTO staff_badges (merchant_id, user_id, badge_type, refund_limit, velocity_cooldown_blocks)
           VALUES ($1, $2, 'owner', 999999999, 0)
           ON CONFLICT DO NOTHING`,
          [merchantId, merchantUserId]
        );
      }
    }

    logger.info('Database seeding completed successfully!');
    logger.info('');
    logger.info('=== Test Accounts ===');
    logger.info('Customer Account:');
    logger.info('  Email: customer@test.com');
    logger.info('  Password: TestPass123!');
    logger.info('');
    logger.info('Merchant Account:');
    logger.info('  Email: merchant@test.com');
    logger.info('  Password: TestPass123!');
    logger.info('=====================');
  } catch (error) {
    logger.error('Seeding error:', error);
    throw error;
  } finally {
    await closeDatabase();
    process.exit(0);
  }
}

seed();
