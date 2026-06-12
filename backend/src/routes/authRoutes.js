const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, updateMe, changePassword } = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// ── Token Bucket rate limiter for auth endpoints (per IP) ─────────────────────
// Starts with 10 tokens; 1 token refills every 30 s (max 2/min sustained).
// A short burst (e.g. fat-finger retries) is absorbed; brute-force is blocked.
const AUTH_BUCKET_MAX = 10;
const AUTH_REFILL_MS  = 30_000; // 1 token per 30 s → 2/min sustained

const authBuckets = new Map(); // ip → { tokens, lastRefill }

// Evict buckets idle for more than 10 minutes to prevent memory growth
setInterval(() => {
  const cutoff = Date.now() - 10 * 60 * 1000;
  for (const [ip, bucket] of authBuckets) {
    if (bucket.lastRefill < cutoff) authBuckets.delete(ip);
  }
}, 5 * 60 * 1000).unref(); // .unref() so this timer won't keep the process alive

function consumeAuthToken(ip) {
  const now = Date.now();
  if (!authBuckets.has(ip)) {
    authBuckets.set(ip, { tokens: AUTH_BUCKET_MAX, lastRefill: now });
  }
  const bucket = authBuckets.get(ip);
  const tokensToAdd = Math.floor((now - bucket.lastRefill) / AUTH_REFILL_MS);
  if (tokensToAdd > 0) {
    bucket.tokens = Math.min(AUTH_BUCKET_MAX, bucket.tokens + tokensToAdd);
    bucket.lastRefill = now;
  }
  if (bucket.tokens < 1) return false;
  bucket.tokens -= 1;
  return true;
}

const authLimiter = (req, res, next) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  if (!consumeAuthToken(ip)) {
    return res.status(429).json({
      success: false,
      message: 'Too many attempts. Please wait a moment before trying again.',
    });
  }
  next();
};

// ── Validation rules ──────────────────────────────────────────────────────────

const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),
];

const updateMeValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),

  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
];

// ── Routes ────────────────────────────────────────────────────────────────────

// POST /api/auth/register
router.post('/register', authLimiter, registerValidation, register);

// POST /api/auth/login
router.post('/login', authLimiter, loginValidation, login);

// GET /api/auth/me  — protected, must send Bearer token
router.get('/me', protect, getMe);

// PATCH /api/auth/me — update name / email
router.patch('/me', protect, updateMeValidation, updateMe);

// POST /api/auth/change-password
router.post('/change-password', protect, changePassword);

module.exports = router;
