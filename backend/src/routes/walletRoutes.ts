import { Router } from 'express';
import { body, param } from 'express-validator';
import { WalletController } from '../controllers/walletController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// All wallet routes require authentication
router.use(authenticate);

// Create wallet validation
const createWalletValidation = [
  body('wallet_type').optional().isIn(['main', 'collection_box']).withMessage('Invalid wallet type'),
];

// Import wallet validation
const importWalletValidation = [
  body('mnemonic').notEmpty().withMessage('Mnemonic is required'),
  body('wallet_type').optional().isIn(['main', 'collection_box']).withMessage('Invalid wallet type'),
];

// Send transaction validation
const sendTransactionValidation = [
  body('wallet_id').isUUID().withMessage('Valid wallet ID required'),
  body('to_address').notEmpty().withMessage('Recipient address required'),
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount required'),
  body('unit').optional().isIn(['bch', 'sat']).withMessage('Invalid unit'),
];

// Payment request validation
const paymentRequestValidation = [
  body('wallet_id').isUUID().withMessage('Valid wallet ID required'),
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount required'),
  body('description').optional().isString().withMessage('Description must be a string'),
];

// ID validation
const idValidation = [
  param('id').isUUID().withMessage('Invalid wallet ID'),
];

// Routes
router.post('/create', validate(createWalletValidation), asyncHandler(WalletController.createWallet));
router.post('/import', validate(importWalletValidation), asyncHandler(WalletController.importWallet));
router.get('/', asyncHandler(WalletController.getUserWallets));
router.get('/:id/balance', validate(idValidation), asyncHandler(WalletController.getWalletBalance));
router.post('/send', validate(sendTransactionValidation), asyncHandler(WalletController.sendTransaction));
router.post('/payment-request', validate(paymentRequestValidation), asyncHandler(WalletController.generatePaymentRequest));

export default router;
