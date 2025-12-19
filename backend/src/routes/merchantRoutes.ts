import { Router } from 'express';
import { body } from 'express-validator';
import { MerchantController } from '../controllers/merchantController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// All merchant routes require authentication
router.use(authenticate);

// Register merchant validation
const registerMerchantValidation = [
  body('business_name').notEmpty().withMessage('Business name is required'),
  body('business_type').optional().isString().withMessage('Business type must be a string'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
];

// Update merchant validation
const updateMerchantValidation = [
  body('business_name').optional().isString().withMessage('Business name must be a string'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
];

// Badge validation
const badgeValidation = [
  body('badge_type')
    .isIn(['employee', 'manager', 'owner'])
    .withMessage('Invalid badge type'),
];

// Routes
router.post('/register', validate(registerMerchantValidation), asyncHandler(MerchantController.registerMerchant));
router.get('/profile', asyncHandler(MerchantController.getMerchantProfile));
router.put('/profile', validate(updateMerchantValidation), asyncHandler(MerchantController.updateMerchantProfile));
router.post('/badge', validate(badgeValidation), asyncHandler(MerchantController.setStaffBadge));
router.get('/badge', asyncHandler(MerchantController.getStaffBadge));

export default router;
