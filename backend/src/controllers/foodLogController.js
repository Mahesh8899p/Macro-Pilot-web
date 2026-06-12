const { Op } = require('sequelize');
const { FoodLog, Food } = require('../models');

const VALID_MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'uncategorized'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/food-logs?date=YYYY-MM-DD
exports.getLogs = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date || !DATE_RE.test(date)) {
      return res.status(400).json({ success: false, message: 'Provide a valid date (YYYY-MM-DD).' });
    }

    const logs = await FoodLog.findAll({
      where: { userId: req.user.id, date },
      include: [{ model: Food, as: 'food' }],
      order: [['createdAt', 'ASC']],
    });

    return res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
};

// POST /api/food-logs
exports.createLog = async (req, res, next) => {
  try {
    const { foodId, meal_type, serving_g, serving_description, date } = req.body;

    if (!foodId || !serving_g || !date) {
      return res.status(400).json({ success: false, message: 'foodId, serving_g and date are required.' });
    }

    if (!DATE_RE.test(date)) {
      return res.status(400).json({ success: false, message: 'date must be in YYYY-MM-DD format.' });
    }

    const servingNum = parseFloat(serving_g);
    if (isNaN(servingNum) || servingNum <= 0 || servingNum > 10000) {
      return res.status(400).json({ success: false, message: 'serving_g must be a positive number up to 10,000 g.' });
    }

    const resolvedMealType = meal_type || 'uncategorized';
    if (!VALID_MEAL_TYPES.includes(resolvedMealType)) {
      return res.status(400).json({ success: false, message: `meal_type must be one of: ${VALID_MEAL_TYPES.join(', ')}.` });
    }

    if (serving_description && typeof serving_description === 'string' && serving_description.length > 200) {
      return res.status(400).json({ success: false, message: 'serving_description must be 200 characters or fewer.' });
    }

    const food = await Food.findByPk(foodId);
    if (!food) return res.status(404).json({ success: false, message: 'Food not found.' });

    const log = await FoodLog.create({
      userId: req.user.id,
      foodId,
      meal_type: resolvedMealType,
      serving_g: servingNum,
      serving_description: serving_description || null,
      date,
    });

    const logWithFood = await FoodLog.findByPk(log.id, {
      include: [{ model: Food, as: 'food' }],
    });

    return res.status(201).json({ success: true, data: logWithFood });
  } catch (err) {
    next(err);
  }
};

// GET /api/food-logs/daily?range=7d  — per-day totals for charts
exports.getDailyTotals = async (req, res, next) => {
  try {
    const { range = '7d' } = req.query;
    const DAYS_MAP = { '7d': 7, '14d': 14, '28d': 28, '1m': 30, '3m': 90, '6m': 180, '1y': 365 };
    const days = DAYS_MAP[range] || 7;

    const toStr = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days + 1);
    const startStr = toStr(startDate);
    const todayStr = toStr(new Date());

    const logs = await FoodLog.findAll({
      where: { userId: req.user.id, date: { [Op.between]: [startStr, todayStr] } },
      include: [{ model: Food, as: 'food' }],
    });

    const byDate = {};
    for (const log of logs) {
      const d = log.date;
      if (!byDate[d]) byDate[d] = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
      const mult = parseFloat(log.serving_g) / 100;
      byDate[d].kcal    += (parseFloat(log.food?.calories_per_100g) || 0) * mult;
      byDate[d].protein += (parseFloat(log.food?.protein_per_100g)  || 0) * mult;
      byDate[d].carbs   += (parseFloat(log.food?.carbs_per_100g)    || 0) * mult;
      byDate[d].fat     += (parseFloat(log.food?.fat_per_100g)      || 0) * mult;
    }

    // Build full date range (fill missing days with 0)
    const result = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const dateStr = toStr(d);
      const row = byDate[dateStr] || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
      result.push({
        date:    dateStr,
        kcal:    Math.round(row.kcal    * 10) / 10,
        protein: Math.round(row.protein * 10) / 10,
        carbs:   Math.round(row.carbs   * 10) / 10,
        fat:     Math.round(row.fat     * 10) / 10,
      });
    }

    return res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

// GET /api/food-logs/summary?range=7d  (or 14d,21d,28d,56d,1m,3m,6m,1y,all,custom)
exports.getSummary = async (req, res, next) => {
  try {
    const { range = '7d', startDate: customStart, endDate: customEnd } = req.query;

    const todayStr = (() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })();

    const DAYS_MAP = { '7d': 7, '14d': 14, '21d': 21, '28d': 28, '56d': 56, '1m': 30, '3m': 90, '6m': 180, '1y': 365 };

    let dateWhere = {};
    if (range === 'custom') {
      if (!customStart || !customEnd) {
        return res.status(400).json({ success: false, message: 'startDate and endDate required for custom range.' });
      }
      if (!DATE_RE.test(customStart) || !DATE_RE.test(customEnd)) {
        return res.status(400).json({ success: false, message: 'startDate and endDate must be in YYYY-MM-DD format.' });
      }
      dateWhere = { [Op.between]: [customStart, customEnd] };
    } else if (range !== 'all') {
      const days = DAYS_MAP[range] || 7;
      const start = new Date();
      start.setDate(start.getDate() - days + 1);
      const startStr = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
      dateWhere = { [Op.between]: [startStr, todayStr] };
    }

    const where = { userId: req.user.id };
    if (Object.keys(dateWhere).length) where.date = dateWhere;

    const logs = await FoodLog.findAll({
      where,
      include: [{ model: Food, as: 'food' }],
    });

    if (logs.length === 0) return res.json({ success: true, data: null });

    // Accumulate per-day totals
    const byDate = {};
    for (const log of logs) {
      const d = log.date;
      if (!byDate[d]) byDate[d] = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
      const mult = parseFloat(log.serving_g) / 100;
      byDate[d].kcal    += (parseFloat(log.food?.calories_per_100g) || 0) * mult;
      byDate[d].protein += (parseFloat(log.food?.protein_per_100g)  || 0) * mult;
      byDate[d].carbs   += (parseFloat(log.food?.carbs_per_100g)    || 0) * mult;
      byDate[d].fat     += (parseFloat(log.food?.fat_per_100g)      || 0) * mult;
    }

    const days = Object.values(byDate);
    const count = days.length;
    const avg = (key) => days.reduce((s, d) => s + d[key], 0) / count;

    return res.json({
      success: true,
      data: {
        daysLogged:      count,
        avgKcal:         Math.round(avg('kcal')        * 10) / 10,
        avgProtein:      Math.round(avg('protein')     * 10) / 10,
        avgCarbs:        Math.round(avg('carbs')       * 10) / 10,
        avgFat:          Math.round(avg('fat')         * 10) / 10,
        avgFiber:        Math.round(avg('fiber')       * 10) / 10,
        avgIron:         Math.round(avg('iron')        * 100) / 100,
        avgCalcium:      Math.round(avg('calcium')     * 10) / 10,
        avgVitaminA:     Math.round(avg('vitamin_a')   * 10) / 10,
        avgVitaminC:     Math.round(avg('vitamin_c')   * 10) / 10,
        avgVitaminB12:   Math.round(avg('vitamin_b12') * 100) / 100,
        avgFolate:       Math.round(avg('folate')      * 10) / 10,
        avgPotassium:    Math.round(avg('potassium')   * 10) / 10,
      },
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/food-logs/:id
exports.deleteLog = async (req, res, next) => {
  try {
    const log = await FoodLog.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!log) return res.status(404).json({ success: false, message: 'Log entry not found.' });

    await log.destroy();
    return res.json({ success: true, message: 'Entry deleted.' });
  } catch (err) {
    next(err);
  }
};
