import { Router } from 'express';
import { body, param } from 'express-validator';
import { TransactionController } from '../controllers/transactionController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// All transaction routes require authentication
router.use(authenticate);

// Create transaction validation
const createTransactionValidation = [
  body('wallet_id').isUUID().withMessage('Valid wallet ID required'),
  body('transaction_hash').notEmpty().withMessage('Transaction hash required'),
  body('type').isIn(['send', 'receive', 'payment', 'refund', 'stake', 'unstake', 'yield_claim']).withMessage('Invalid transaction type'),
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount required'),
  body('fee').optional().isFloat({ min: 0 }).withMessage('Valid fee required'),
  body('from_address').notEmpty().withMessage('From address required'),
  body('to_address').notEmpty().withMessage('To address required'),
  body('metadata').optional().isObject().withMessage('Metadata must be an object'),
];

// ID validation
const idValidation = [
  param('id').isUUID().withMessage('Invalid transaction ID'),
];

// Hash validation
const hashValidation = [
  param('hash').notEmpty().withMessage('Transaction hash required'),
];

// Routes
router.get('/', asyncHandler(TransactionController.getAllTransactions));
router.get('/stats', asyncHandler(TransactionController.getTransactionStats));
router.get('/:id', validate(idValidation), asyncHandler(TransactionController.getTransactionById));
router.get('/hash/:hash', validate(hashValidation), asyncHandler(TransactionController.getTransactionByHash));
router.post('/', validate(createTransactionValidation), asyncHandler(TransactionController.createTransaction));

export default router;
