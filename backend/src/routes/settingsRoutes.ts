import { Router } from 'express';
import { body } from 'express-validator';
import { SettingsController } from '../controllers/settingsController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// All settings routes require authentication
router.use(authenticate);

// Update settings validation
const updateSettingsValidation = [
  body('theme').optional().isIn(['light', 'dark', 'system', 'bluedolla']).withMessage('Invalid theme'),
  body('notifications_enabled').optional().isBoolean().withMessage('notifications_enabled must be boolean'),
  body('push_notifications').optional().isBoolean().withMessage('push_notifications must be boolean'),
  body('email_notifications').optional().isBoolean().withMessage('email_notifications must be boolean'),
  body('sms_notifications').optional().isBoolean().withMessage('sms_notifications must be boolean'),
  body('biometric_enabled').optional().isBoolean().withMessage('biometric_enabled must be boolean'),
  body('pin_enabled').optional().isBoolean().withMessage('pin_enabled must be boolean'),
  body('two_factor_enabled').optional().isBoolean().withMessage('two_factor_enabled must be boolean'),
  body('language').optional().isLength({ max: 10 }).withMessage('Invalid language code'),
  body('currency_display').optional().isIn(['USD', 'BCH']).withMessage('Invalid currency display'),
];

// Routes
router.get('/', asyncHandler(SettingsController.getSettings));
router.put('/', validate(updateSettingsValidation), asyncHandler(SettingsController.updateSettings));
router.post('/reset', asyncHandler(SettingsController.resetSettings));

export default router;
