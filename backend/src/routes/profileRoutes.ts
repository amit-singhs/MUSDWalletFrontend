import { Router } from 'express';
import { body } from 'express-validator';
import { ProfileController } from '../controllers/profileController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// All profile routes require authentication
router.use(authenticate);

// Update profile validation
const updateProfileValidation = [
  body('display_name').optional().isLength({ max: 100 }).withMessage('Display name too long'),
  body('dollar_name').optional().isLength({ max: 50 }).withMessage('Dollar name too long'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
  body('country_code').optional().isLength({ max: 10 }).withMessage('Invalid country code'),
  body('preferred_language').optional().isLength({ max: 10 }).withMessage('Invalid language code'),
];

// Onboarding validation
const onboardingValidation = [
  body('onboarding_data').isObject().withMessage('Onboarding data must be an object'),
];

// App mode validation
const appModeValidation = [
  body('app_mode').isIn(['wallet', 'pos']).withMessage('Invalid app mode'),
];

// Display mode validation
const displayModeValidation = [
  body('display_mode').isIn(['beginner', 'advanced']).withMessage('Invalid display mode'),
];

// Routes
router.put('/profile', validate(updateProfileValidation), asyncHandler(ProfileController.updateProfile));
router.post('/onboarding/stage1', validate(onboardingValidation), asyncHandler(ProfileController.completeOnboardingStage1));
router.put('/app-mode', validate(appModeValidation), asyncHandler(ProfileController.updateAppMode));
router.put('/display-mode', validate(displayModeValidation), asyncHandler(ProfileController.updateDisplayMode));

export default router;
