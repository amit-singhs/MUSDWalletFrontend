import { Router } from 'express';
import { body, param } from 'express-validator';
import { RefundController } from '../controllers/refundController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// All refund routes require authentication
router.use(authenticate);

// Request refund validation
const requestRefundValidation = [
  body('transaction_id').isUUID().withMessage('Valid transaction ID required'),
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount required'),
  body('reason').optional().isString().withMessage('Reason must be a string'),
  body('type').optional().isIn(['async', 'sync']).withMessage('Invalid refund type'),
];

// Update refund status validation
const updateRefundStatusValidation = [
  param('id').isUUID().withMessage('Invalid refund ID'),
  body('status').isIn(['approved', 'rejected']).withMessage('Invalid status'),
  body('rejection_reason').optional().isString().withMessage('Rejection reason must be a string'),
];

// ID validation
const idValidation = [param('id').isUUID().withMessage('Invalid refund ID')];

// Routes

// Customer routes
router.post('/request', validate(requestRefundValidation), asyncHandler(RefundController.requestRefund));
router.get('/customer', asyncHandler(RefundController.getCustomerRefunds));
router.delete('/:id/cancel', validate(idValidation), asyncHandler(RefundController.cancelRefund));

// Merchant routes
router.get('/merchant', asyncHandler(RefundController.getMerchantRefunds));
router.patch('/:id/status', validate(updateRefundStatusValidation), asyncHandler(RefundController.updateRefundStatus));

// Shared routes
router.get('/:id', validate(idValidation), asyncHandler(RefundController.getRefundById));

export default router;
