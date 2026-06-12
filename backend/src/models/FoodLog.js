const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FoodLog = sequelize.define('FoodLog', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  foodId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  meal_type: {
    type: DataTypes.ENUM('uncategorized', 'breakfast', 'lunch', 'dinner', 'snacks'),
    allowNull: false,
    defaultValue: 'uncategorized',
  },
  serving_g: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: false,
  },
  serving_description: {
    type: DataTypes.STRING(150),
    allowNull: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
}, {
  tableName: 'food_logs',
  timestamps: true,
});

module.exports = FoodLog;
