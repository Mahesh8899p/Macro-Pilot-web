const express = require('express');
const { body } = require('express-validator');
const { updateProfile, getProfile } = require('../controllers/profileController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// Validation rules for profile update
const profileValidation = [
  body('sex')
    .optional()
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Sex must be Male, Female, or Other'),

  body('birthday')
    .optional()
    .isDate()
    .withMessage('Birthday must be a valid date (YYYY-MM-DD)')
    .custom((val) => {
      if (new Date(val) >= new Date()) throw new Error('Birthday must be in the past');
      return true;
    }),

  body('height_cm')
    .optional()
    .isFloat({ min: 50, max: 300 })
    .withMessage('Height must be between 50 and 300 cm'),

  body('weight_kg')
    .optional()
    .isFloat({ min: 20, max: 500 })
    .withMessage('Weight must be between 20 and 500 kg'),

  body('activity_level')
    .optional()
    .isIn(['none', 'sedentary', 'light', 'moderate', 'very', 'custom'])
    .withMessage('Invalid activity level'),

  body('custom_kcal')
    .optional()
    .isInt({ min: 500, max: 10000 })
    .withMessage('Custom kcal must be between 500 and 10000'),

  body('weight_goal_kg')
    .optional()
    .isFloat({ min: 20, max: 500 })
    .withMessage('Weight goal must be between 20 and 500 kg'),

  body('goal_rate_lbs_per_week')
    .optional()
    .isFloat({ min: 0.25, max: 2.0 })
    .withMessage('Goal rate must be between 0.25 and 2.0 lbs per week'),

  body('body_fat_pct')
    .optional()
    .isFloat({ min: 1, max: 70 })
    .withMessage('Body fat must be between 1 and 70 percent'),

  body('body_fat_updated_at')
    .optional()
    .isDate()
    .withMessage('body_fat_updated_at must be a valid date'),

  // ── Macro / Energy target fields ──────────────────────────────────────────
  body('custom_energy_enabled')
    .optional()
    .isBoolean().withMessage('custom_energy_enabled must be a boolean'),

  body('add_expenditure_above_baseline')
    .optional()
    .isBoolean().withMessage('add_expenditure_above_baseline must be a boolean'),

  body('carb_tracking_mode')
    .optional()
    .isIn(['net', 'total']).withMessage('carb_tracking_mode must be net or total'),

  body('exclude_fiber')
    .optional()
    .isBoolean().withMessage('exclude_fiber must be a boolean'),

  body('exclude_sugar_alcohols')
    .optional()
    .isBoolean().withMessage('exclude_sugar_alcohols must be a boolean'),

  body('exclude_allulose')
    .optional()
    .isBoolean().withMessage('exclude_allulose must be a boolean'),

  body('exclude_fructose')
    .optional()
    .isBoolean().withMessage('exclude_fructose must be a boolean'),

  body('macro_mode')
    .optional()
    .isIn(['ratios', 'fixed', 'keto']).withMessage('macro_mode must be ratios, fixed, or keto'),

  body('protein_pct')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('protein_pct must be between 0 and 100'),

  body('carb_pct')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('carb_pct must be between 0 and 100'),

  body('fat_pct')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('fat_pct must be between 0 and 100'),

  body('protein_g_fixed')
    .optional({ nullable: true })
    .isFloat({ min: 0, max: 2000 }).withMessage('protein_g_fixed must be between 0 and 2000'),

  body('carb_g_fixed')
    .optional({ nullable: true })
    .isFloat({ min: 0, max: 2000 }).withMessage('carb_g_fixed must be between 0 and 2000'),

  body('fat_g_fixed')
    .optional({ nullable: true })
    .isFloat({ min: 0, max: 2000 }).withMessage('fat_g_fixed must be between 0 and 2000'),
];

// GET  /api/profile      — get logged-in user's profile
router.get('/', getProfile);

// PUT or PATCH  /api/profile      — update profile fields
router.put('/',   profileValidation, updateProfile);
router.patch('/', profileValidation, updateProfile);

module.exports = router;
