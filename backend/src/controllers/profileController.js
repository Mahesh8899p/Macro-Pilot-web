const { validationResult } = require('express-validator');
const { UserProfile } = require('../models');

// Calculate age in whole years from a YYYY-MM-DD birthday string
function calcAge(birthday) {
  if (!birthday) return null;
  const today = new Date();
  const dob   = new Date(birthday + 'T00:00:00');
  let age = today.getFullYear() - dob.getFullYear();
  const notYetHadBirthday =
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate());
  if (notYetHadBirthday) age--;
  return age;
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/profile
// @desc    Create or update the logged-in user's profile
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, errors: errors.array() });
  }

  const {
    sex, birthday, height_cm, weight_kg, activity_level, custom_kcal,
    weight_goal_kg, goal_rate_lbs_per_week, body_fat_pct, body_fat_updated_at,
    custom_energy_enabled, add_expenditure_above_baseline,
    carb_tracking_mode, exclude_fiber, exclude_sugar_alcohols, exclude_allulose, exclude_fructose,
    macro_mode, protein_pct, carb_pct, fat_pct,
  } = req.body;

  try {
    // findOrCreate ensures a profile row exists even on first save
    const [profile] = await UserProfile.findOrCreate({
      where: { userId: req.user.id },
      defaults: { userId: req.user.id },
    });

    if (sex            !== undefined) profile.sex            = sex;
    if (birthday       !== undefined) profile.birthday       = birthday;
    if (height_cm      !== undefined) profile.height_cm      = height_cm;
    if (weight_kg      !== undefined) profile.weight_kg      = weight_kg;
    if (activity_level !== undefined) profile.activity_level = activity_level;
    if (custom_kcal    !== undefined) profile.custom_kcal    = custom_kcal;
    if (weight_goal_kg               !== undefined) profile.weight_goal_kg               = weight_goal_kg;
    if (goal_rate_lbs_per_week       !== undefined) profile.goal_rate_lbs_per_week       = goal_rate_lbs_per_week;
    if (body_fat_pct                   !== undefined) profile.body_fat_pct                   = body_fat_pct;
    if (body_fat_updated_at            !== undefined) profile.body_fat_updated_at            = body_fat_updated_at;
    if (custom_energy_enabled          !== undefined) profile.custom_energy_enabled          = custom_energy_enabled;
    if (add_expenditure_above_baseline !== undefined) profile.add_expenditure_above_baseline = add_expenditure_above_baseline;
    if (carb_tracking_mode             !== undefined) profile.carb_tracking_mode             = carb_tracking_mode;
    if (exclude_fiber                  !== undefined) profile.exclude_fiber                  = exclude_fiber;
    if (exclude_sugar_alcohols         !== undefined) profile.exclude_sugar_alcohols         = exclude_sugar_alcohols;
    if (exclude_allulose               !== undefined) profile.exclude_allulose               = exclude_allulose;
    if (exclude_fructose               !== undefined) profile.exclude_fructose               = exclude_fructose;
    if (macro_mode                     !== undefined) profile.macro_mode                     = macro_mode;
    if (protein_pct                    !== undefined) profile.protein_pct                    = protein_pct;
    if (carb_pct                       !== undefined) profile.carb_pct                       = carb_pct;
    if (fat_pct                        !== undefined) profile.fat_pct                        = fat_pct;
    if (req.body.protein_g_fixed       !== undefined) profile.protein_g_fixed                = req.body.protein_g_fixed;
    if (req.body.carb_g_fixed          !== undefined) profile.carb_g_fixed                   = req.body.carb_g_fixed;
    if (req.body.fat_g_fixed           !== undefined) profile.fat_g_fixed                    = req.body.fat_g_fixed;

    await profile.save();

    const plain = profile.toJSON();
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      profile: { ...plain, age: calcAge(plain.birthday) },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/profile
// @desc    Get current user's profile
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ where: { userId: req.user.id } });

    const plain = profile ? profile.toJSON() : null;
    res.status(200).json({
      success: true,
      profile: plain ? { ...plain, age: calcAge(plain.birthday) } : null,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};
