const axios = require('axios');
const { Food } = require('../models');

const USDA_BASE = 'https://api.nal.usda.gov/fdc/v1';
const USDA_KEY = process.env.USDA_API_KEY || 'DEMO_KEY';
//Rate Limiter Applied
// ── Token Bucket Rate Limiter (per user) ──────────────────────────────────────
const BUCKET_MAX = 10;          // max tokens per user
const REFILL_RATE_MS = 6000;    // 1 token every 6 seconds (10/min)

const userBuckets = new Map();  // userId → { tokens, lastRefill }

// Clean up buckets inactive for more than 5 minutes to prevent memory leaks
setInterval(() => {
  const cutoff = Date.now() - 5 * 60 * 1000;
  for (const [userId, bucket] of userBuckets) {
    if (bucket.lastRefill < cutoff) userBuckets.delete(userId);
  }
}, 60 * 1000);

function consumeToken(userId) {
  const now = Date.now();

  if (!userBuckets.has(userId)) {
    userBuckets.set(userId, { tokens: BUCKET_MAX, lastRefill: now });
  }

  const bucket = userBuckets.get(userId);

  // Refill tokens based on elapsed time
  const elapsed = now - bucket.lastRefill;
  const tokensToAdd = Math.floor(elapsed / REFILL_RATE_MS);
  if (tokensToAdd > 0) {
    bucket.tokens = Math.min(BUCKET_MAX, bucket.tokens + tokensToAdd);
    bucket.lastRefill = now;
  }

  if (bucket.tokens < 1) return false; // bucket empty
  bucket.tokens -= 1;
  return true;
}

// Nutrient IDs in USDA FoodData Central
const NUTRIENT_IDS = {
  energy:      1008,
  protein:     1003,
  carbs:       1005,
  fat:         1004,
  fiber:       1079,
  iron:        1089,
  calcium:     1087,
  vitamin_a:   1104, // IU
  vitamin_c:   1162,
  vitamin_b12: 1178,
  folate:      1177,
  potassium:   1092,
};

function extractNutrient(nutrients, id) {
  const n = nutrients.find((n) => n.nutrientId === id);
  return n ? parseFloat(n.value) || 0 : 0;
}

// GET /api/foods/search?query=banana
exports.searchFoods = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query || query.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Query must be at least 2 characters.' });
    }

    // ── Rate limit check ──────────────────────────────────────────────────────
    if (!consumeToken(req.user.id)) {
      return res.status(429).json({
        success: false,
        message: 'Too many searches. Please wait a moment before searching again.',
      });
    }

    const response = await axios.get(`${USDA_BASE}/foods/search`, {
      params: {
        query: query.trim(),
        api_key: USDA_KEY,
        pageSize: 25,
      },
    });

    const foods = (response.data.foods || []).map((item) => {
      const nutrients = item.foodNutrients || [];
      return {
        fdc_id: item.fdcId,
        name: item.description,
        brand: item.brandOwner || item.brandName || null,
        calories_per_100g:  extractNutrient(nutrients, NUTRIENT_IDS.energy),
        protein_per_100g:   extractNutrient(nutrients, NUTRIENT_IDS.protein),
        carbs_per_100g:     extractNutrient(nutrients, NUTRIENT_IDS.carbs),
        fat_per_100g:       extractNutrient(nutrients, NUTRIENT_IDS.fat),
        fiber_per_100g:     extractNutrient(nutrients, NUTRIENT_IDS.fiber),
        iron_per_100g:      extractNutrient(nutrients, NUTRIENT_IDS.iron),
        calcium_per_100g:   extractNutrient(nutrients, NUTRIENT_IDS.calcium),
        vitamin_a_per_100g: extractNutrient(nutrients, NUTRIENT_IDS.vitamin_a),
        vitamin_c_per_100g: extractNutrient(nutrients, NUTRIENT_IDS.vitamin_c),
        vitamin_b12_per_100g: extractNutrient(nutrients, NUTRIENT_IDS.vitamin_b12),
        folate_per_100g:    extractNutrient(nutrients, NUTRIENT_IDS.folate),
        potassium_per_100g: extractNutrient(nutrients, NUTRIENT_IDS.potassium),
        servings: (() => {
          // SR Legacy / Foundation foods → foodPortions array
          const portions = (item.foodPortions || [])
            .filter(p => p.gramWeight > 0)
            .map(p => ({
              portionDescription: p.portionDescription || p.measureUnit?.name || '',
              modifier: p.modifier || '',
              gramWeight: p.gramWeight,
            }));
          if (portions.length > 0) return portions;

          // Branded foods → servingSize + householdServingFullText
          if (item.servingSize > 0) {
            const label = item.householdServingFullText || `${item.servingSize} ${item.servingSizeUnit || 'g'}`;
            return [{ portionDescription: label, modifier: '', gramWeight: item.servingSize }];
          }

          return [];
        })(),
      };
    });

    return res.json({ success: true, data: foods });
  } catch (err) {
    next(err);
  }
};

// POST /api/foods  — save a USDA food to the local DB (upsert by fdc_id)
exports.saveFood = async (req, res, next) => {
  try {
    const { fdc_id, name, brand, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g } = req.body;

    let food;
    if (fdc_id) {
      [food] = await Food.findOrCreate({
        where: { fdc_id },
        defaults: {
          name, brand,
          calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g,
          iron_per_100g:        req.body.iron_per_100g        || 0,
          calcium_per_100g:     req.body.calcium_per_100g     || 0,
          vitamin_a_per_100g:   req.body.vitamin_a_per_100g   || 0,
          vitamin_c_per_100g:   req.body.vitamin_c_per_100g   || 0,
          vitamin_b12_per_100g: req.body.vitamin_b12_per_100g || 0,
          folate_per_100g:      req.body.folate_per_100g      || 0,
          potassium_per_100g:   req.body.potassium_per_100g   || 0,
        },
      });
    } else {
      food = await Food.create({
        name, brand,
        calories_per_100g: calories_per_100g || 0,
        protein_per_100g:  protein_per_100g  || 0,
        carbs_per_100g:    carbs_per_100g    || 0,
        fat_per_100g:      fat_per_100g      || 0,
        fiber_per_100g:    fiber_per_100g    || 0,
        created_by: req.user.id,
      });
    }

    return res.status(201).json({ success: true, data: food });
  } catch (err) {
    next(err);
  }
};
