const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Food = sequelize.define('Food', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  fdc_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    unique: true,
    allowNull: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  brand: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  calories_per_100g: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: false,
    defaultValue: 0,
  },
  protein_per_100g: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: false,
    defaultValue: 0,
  },
  carbs_per_100g: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: false,
    defaultValue: 0,
  },
  fat_per_100g: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: false,
    defaultValue: 0,
  },
  fiber_per_100g: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: false,
    defaultValue: 0,
  },
  // ── Micronutrients ────────────────────────────────────────────────────────
  iron_per_100g: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: false,
    defaultValue: 0,
  },
  calcium_per_100g: {
    type: DataTypes.DECIMAL(7, 2),
    allowNull: false,
    defaultValue: 0,
  },
  vitamin_a_per_100g: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: false,
    defaultValue: 0,
  },
  vitamin_c_per_100g: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: false,
    defaultValue: 0,
  },
  vitamin_b12_per_100g: {
    type: DataTypes.DECIMAL(6, 3),
    allowNull: false,
    defaultValue: 0,
  },
  folate_per_100g: {
    type: DataTypes.DECIMAL(7, 2),
    allowNull: false,
    defaultValue: 0,
  },
  potassium_per_100g: {
    type: DataTypes.DECIMAL(7, 2),
    allowNull: false,
    defaultValue: 0,
  },
  created_by: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true,
  },
}, {
  tableName: 'foods',
  timestamps: true,
});

module.exports = Food;
