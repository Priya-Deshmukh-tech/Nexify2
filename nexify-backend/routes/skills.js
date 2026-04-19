const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/skills
router.get('/', async (req, res) => {
  try {
    const [skills] = await db.execute('SELECT * FROM Skills ORDER BY category, skill_name');
    res.json({ success: true, skills });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
