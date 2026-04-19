const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/reviews/user/:userId
router.get('/user/:userId', async (req, res) => {
  try {
    const [reviews] = await db.execute(`
      SELECT r.*, u.username as reviewer_name, u.avatar_url as reviewer_avatar, p.title as project_title
      FROM Reviews r
      JOIN Users u ON r.reviewer_id = u.user_id
      JOIN Projects p ON r.project_id = p.project_id
      WHERE r.reviewee_id = ?
      ORDER BY r.created_at DESC
    `, [req.params.userId]);
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/reviews
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { project_id, reviewee_id, rating, comment } = req.body;

    if (!project_id || !reviewee_id || !rating) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be 1-5' });
    }

    const [result] = await db.execute(
      'INSERT INTO Reviews (project_id, reviewer_id, reviewee_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [project_id, req.user.user_id, reviewee_id, rating, comment || null]
    );

    // Update developer rating
    const [avgResult] = await db.execute(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as total FROM Reviews WHERE reviewee_id = ?',
      [reviewee_id]
    );

    await db.execute(
      'UPDATE Developer SET rating = ?, total_reviews = ? WHERE user_id = ?',
      [avgResult[0].avg_rating, avgResult[0].total, reviewee_id]
    );

    res.status(201).json({ success: true, review_id: result.insertId, message: 'Review submitted' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'You have already reviewed this project' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
