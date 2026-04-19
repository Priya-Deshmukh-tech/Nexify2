const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/messages/conversations - Get all conversations for user
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const [convos] = await db.execute(`
      SELECT DISTINCT
        CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END as other_user_id,
        u.username as other_username, u.avatar_url as other_avatar,
        (SELECT content FROM Messages WHERE
          (sender_id = ? AND receiver_id = other_user_id) OR
          (sender_id = other_user_id AND receiver_id = ?)
          ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM Messages WHERE
          (sender_id = ? AND receiver_id = other_user_id) OR
          (sender_id = other_user_id AND receiver_id = ?)
          ORDER BY created_at DESC LIMIT 1) as last_message_time,
        (SELECT COUNT(*) FROM Messages WHERE sender_id = other_user_id AND receiver_id = ? AND is_read = 0) as unread_count
      FROM Messages m
      JOIN Users u ON u.user_id = CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END
      WHERE m.sender_id = ? OR m.receiver_id = ?
      ORDER BY last_message_time DESC
    `, [req.user.user_id, req.user.user_id, req.user.user_id, req.user.user_id,
        req.user.user_id, req.user.user_id, req.user.user_id, req.user.user_id, req.user.user_id]);

    res.json({ success: true, conversations: convos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/messages/:userId - Get messages with a specific user
router.get('/:userId', authenticateToken, async (req, res) => {
  try {
    const myId = req.user.user_id;
    const otherId = parseInt(req.params.userId);

    const [messages] = await db.execute(`
      SELECT m.*, u.username as sender_name, u.avatar_url as sender_avatar
      FROM Messages m
      JOIN Users u ON m.sender_id = u.user_id
      WHERE (m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?)
      ORDER BY m.created_at ASC
    `, [myId, otherId, otherId, myId]);

    // Mark as read
    await db.execute(
      'UPDATE Messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ?',
      [otherId, myId]
    );

    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/messages - Send a message
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { receiver_id, content, project_id } = req.body;

    if (!receiver_id || !content) {
      return res.status(400).json({ success: false, message: 'receiver_id and content required' });
    }

    if (receiver_id === req.user.user_id) {
      return res.status(400).json({ success: false, message: 'Cannot message yourself' });
    }

    const [result] = await db.execute(
      'INSERT INTO Messages (sender_id, receiver_id, content, project_id) VALUES (?, ?, ?, ?)',
      [req.user.user_id, receiver_id, content, project_id || null]
    );

    res.status(201).json({
      success: true,
      message_id: result.insertId,
      message: 'Message sent'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
