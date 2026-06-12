const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Snapshot = sequelize.define('Snapshot', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  photo_data: {
    type: DataTypes.TEXT('long'),
    allowNull: false,
    comment: 'base64-encoded image with data URI prefix',
  },
  weight_kg: {
    type: DataTypes.DECIMAL(5, 1),
    allowNull: true,
  },
  notes: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
}, {
  tableName: 'snapshots',
  timestamps: true,
});

module.exports = Snapshot;
