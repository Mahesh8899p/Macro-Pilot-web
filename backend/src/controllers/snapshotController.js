const { Snapshot } = require('../models');

// Allowed base64 image prefixes (JPEG, PNG, WebP, GIF)
const ALLOWED_IMAGE_PREFIXES = [
  'data:image/jpeg;base64,',
  'data:image/jpg;base64,',
  'data:image/png;base64,',
  'data:image/webp;base64,',
  'data:image/gif;base64,',
];

function isValidImageDataUri(value) {
  return typeof value === 'string' && ALLOWED_IMAGE_PREFIXES.some((p) => value.startsWith(p));
}

// GET /api/snapshots
exports.getAll = async (req, res, next) => {
  try {
    const snapshots = await Snapshot.findAll({
      where: { userId: req.user.id },
      order: [['date', 'DESC']],
    });
    return res.json({ success: true, data: snapshots });
  } catch (err) {
    next(err);
  }
};

// POST /api/snapshots
exports.create = async (req, res, next) => {
  try {
    const { date, photo_data, weight_kg, notes } = req.body;
    if (!photo_data) {
      return res.status(400).json({ success: false, message: 'photo_data is required' });
    }
    if (!isValidImageDataUri(photo_data)) {
      return res.status(400).json({ success: false, message: 'photo_data must be a valid JPEG, PNG, WebP, or GIF data URI.' });
    }
    if (notes && typeof notes === 'string' && notes.length > 1000) {
      return res.status(400).json({ success: false, message: 'notes must be 1,000 characters or fewer.' });
    }
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ success: false, message: 'date must be in YYYY-MM-DD format.' });
    }
    const snap = await Snapshot.create({
      userId: req.user.id,
      date: date || new Date().toISOString().slice(0, 10),
      photo_data,
      weight_kg: weight_kg || null,
      notes: notes || null,
    });
    return res.status(201).json({ success: true, data: snap });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/snapshots/:id
exports.remove = async (req, res, next) => {
  try {
    const snap = await Snapshot.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!snap) return res.status(404).json({ success: false, message: 'Snapshot not found' });
    await snap.destroy();
    return res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
