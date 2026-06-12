const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const UserProfile = sequelize.define(
  'UserProfile',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    // Foreign key — links to users.id (set up in models/index.js)
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      unique: true, // one profile per user
    },
    sex: {
      type: DataTypes.ENUM('Male', 'Female', 'Other'),
      allowNull: true,
    },
    birthday: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: { msg: 'Birthday must be a valid date' },
      },
    },
    height_cm: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: true,
      validate: {
        min: { args: [50],  msg: 'Height must be at least 50 cm' },
        max: { args: [300], msg: 'Height must be under 300 cm' },
      },
    },
    weight_kg: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: true,
      validate: {
        min: { args: [20],  msg: 'Weight must be at least 20 kg' },
        max: { args: [500], msg: 'Weight must be under 500 kg' },
      },
    },
    activity_level: {
      type: DataTypes.ENUM('none', 'sedentary', 'light', 'moderate', 'very', 'custom'),
      allowNull: true,
    },
    custom_kcal: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: { args: [500],   msg: 'Custom kcal must be at least 500' },
        max: { args: [10000], msg: 'Custom kcal must be under 10000' },
      },
    },
    weight_goal_kg: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: true,
      validate: {
        min: { args: [20],  msg: 'Weight goal must be at least 20 kg' },
        max: { args: [500], msg: 'Weight goal must be under 500 kg' },
      },
    },
    goal_rate_lbs_per_week: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
      validate: {
        min: { args: [0.25], msg: 'Goal rate must be at least 0.25 lbs/week' },
        max: { args: [2.0],  msg: 'Goal rate must be under 2.0 lbs/week' },
      },
    },
    body_fat_pct: {
      type: DataTypes.DECIMAL(4, 1),
      allowNull: true,
      validate: {
        min: { args: [1],  msg: 'Body fat must be at least 1%' },
        max: { args: [70], msg: 'Body fat must be under 70%' },
      },
    },
    body_fat_updated_at: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    // ── Targets settings ────────────────────────────────────────────────────
    custom_energy_enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    add_expenditure_above_baseline: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    carb_tracking_mode: {
      type: DataTypes.ENUM('net', 'total'),
      defaultValue: 'net',
    },
    exclude_fiber: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    exclude_sugar_alcohols: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    exclude_allulose: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    exclude_fructose: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    macro_mode: {
      type: DataTypes.ENUM('ratios', 'fixed', 'keto'),
      defaultValue: 'ratios',
    },
    protein_pct: {
      type: DataTypes.DECIMAL(4, 1),
      defaultValue: 30.0,
    },
    carb_pct: {
      type: DataTypes.DECIMAL(4, 1),
      defaultValue: 54.0,
    },
    fat_pct: {
      type: DataTypes.DECIMAL(4, 1),
      defaultValue: 16.0,
    },
    protein_g_fixed: {
      type: DataTypes.DECIMAL(6, 1),
      allowNull: true,
    },
    carb_g_fixed: {
      type: DataTypes.DECIMAL(6, 1),
      allowNull: true,
    },
    fat_g_fixed: {
      type: DataTypes.DECIMAL(6, 1),
      allowNull: true,
    },
  },
  {
    tableName: 'user_profiles',
    timestamps: true,
  }
);

module.exports = UserProfile;
