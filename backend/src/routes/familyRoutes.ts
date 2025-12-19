import { Router } from 'express';
import { body, param } from 'express-validator';
import { FamilyController } from '../controllers/familyController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// All family routes require authentication
router.use(authenticate);

// Create contact validation
const createContactValidation = [
  body('name').notEmpty().isLength({ max: 255 }).withMessage('Name is required and must be max 255 characters'),
  body('relationship').optional().isLength({ max: 100 }).withMessage('Relationship must be max 100 characters'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
  body('country_code').optional().isLength({ max: 10 }).withMessage('Invalid country code'),
  body('wallet_address').optional().isLength({ max: 255 }).withMessage('Invalid wallet address'),
  body('is_favorite').optional().isBoolean().withMessage('is_favorite must be boolean'),
];

// Update contact validation
const updateContactValidation = [
  param('id').isUUID().withMessage('Invalid contact ID'),
  body('name').optional().isLength({ max: 255 }).withMessage('Name must be max 255 characters'),
  body('relationship').optional().isLength({ max: 100 }).withMessage('Relationship must be max 100 characters'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
  body('is_favorite').optional().isBoolean().withMessage('is_favorite must be boolean'),
];

// ID validation
const idValidation = [
  param('id').isUUID().withMessage('Invalid contact ID'),
];

// Routes
router.get('/', asyncHandler(FamilyController.getAllContacts));
router.get('/:id', validate(idValidation), asyncHandler(FamilyController.getContactById));
router.post('/', validate(createContactValidation), asyncHandler(FamilyController.createContact));
router.put('/:id', validate(updateContactValidation), asyncHandler(FamilyController.updateContact));
router.delete('/:id', validate(idValidation), asyncHandler(FamilyController.deleteContact));
router.patch('/:id/favorite', validate(idValidation), asyncHandler(FamilyController.toggleFavorite));

export default router;
