import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Registration validation
const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
  body('display_name').optional().isLength({ max: 100 }).withMessage('Display name too long'),
  body('dollar_name').optional().isLength({ max: 50 }).withMessage('Dollar name too long'),
];

// Login validation
const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Refresh token validation
const refreshTokenValidation = [
  body('refreshToken').notEmpty().withMessage('Refresh token is required'),
];

// Routes
router.post('/register', validate(registerValidation), asyncHandler(AuthController.register));
router.post('/login', validate(loginValidation), asyncHandler(AuthController.login));
router.post('/refresh', validate(refreshTokenValidation), asyncHandler(AuthController.refreshToken));
router.post('/logout', authenticate, asyncHandler(AuthController.logout));
router.get('/me', authenticate, asyncHandler(AuthController.getCurrentUser));

export default router;
