import { Router } from 'express';
import authRoutes from './authRoutes';
import profileRoutes from './profileRoutes';
import familyRoutes from './familyRoutes';
import settingsRoutes from './settingsRoutes';
import transactionRoutes from './transactionRoutes';
import walletRoutes from './walletRoutes';
import merchantRoutes from './merchantRoutes';
import refundRoutes from './refundRoutes';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'BlueDollar API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/user', profileRoutes);
router.use('/family', familyRoutes);
router.use('/settings', settingsRoutes);
router.use('/transactions', transactionRoutes);
router.use('/wallets', walletRoutes);
router.use('/merchant', merchantRoutes);
router.use('/refunds', refundRoutes);

export default router;
