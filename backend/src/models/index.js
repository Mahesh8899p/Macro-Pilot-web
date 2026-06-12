const User = require('./User');
const UserProfile = require('./UserProfile');
const Food = require('./Food');
const FoodLog = require('./FoodLog');
const Snapshot = require('./Snapshot');

// ── One-to-one: each User has one UserProfile ─────────────────────────────────
User.hasOne(UserProfile, {
  foreignKey: 'userId',
  as: 'profile',
  onDelete: 'CASCADE',
});

UserProfile.belongsTo(User, {
  foreignKey: 'userId',
});

// ── User → FoodLog ─────────────────────────────────────────────────────────────
User.hasMany(FoodLog, { foreignKey: 'userId', onDelete: 'CASCADE' });
FoodLog.belongsTo(User, { foreignKey: 'userId' });

// ── Food → FoodLog ─────────────────────────────────────────────────────────────
Food.hasMany(FoodLog, { foreignKey: 'foodId' });
FoodLog.belongsTo(Food, { foreignKey: 'foodId', as: 'food' });

// ── User → Snapshot ──────────────────────────────────────────────────────────
User.hasMany(Snapshot, { foreignKey: 'userId', onDelete: 'CASCADE' });
Snapshot.belongsTo(User, { foreignKey: 'userId' });

module.exports = { User, UserProfile, Food, FoodLog, Snapshot };
