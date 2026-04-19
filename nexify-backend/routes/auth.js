const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { username, email, password, role, bio, location, hourly_rate, company_name } = req.body;

    if (!username || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'username, email, password, role are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    if (!['client', 'freelancer'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be client or freelancer' });
    }

    const [existing] = await db.execute(
      'SELECT user_id FROM Users WHERE email = ? OR username = ?',
      [email, username]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email or username already exists' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      'INSERT INTO Users (username, email, password_hash, role, bio, location, hourly_rate) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [username, email.toLowerCase().trim(), password_hash, role, bio || null, location || null, hourly_rate || null]
    );

    const userId = result.insertId;

    if (role === 'freelancer') {
      await db.execute('INSERT INTO Developer (user_id, experience_years) VALUES (?, ?)', [userId, 0]);
    } else if (role === 'client') {
      await db.execute('INSERT INTO Client (user_id, company_name) VALUES (?, ?)', [userId, company_name || null]);
    }

    const token = jwt.sign(
      { user_id: userId, username, email: email.toLowerCase().trim(), role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: { user_id: userId, username, email: email.toLowerCase().trim(), role }
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    // Case-insensitive email lookup
    const [users] = await db.execute(
      'SELECT * FROM Users WHERE LOWER(email) = LOWER(?)',
      [email.trim()]
    );

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = users[0];

    // bcrypt compare
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { user_id: user.user_id, username: user.username, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
        bio: user.bio,
        location: user.location,
        hourly_rate: user.hourly_rate
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await db.execute(
      'SELECT user_id, username, email, role, avatar_url, bio, location, hourly_rate, is_verified, created_at FROM Users WHERE user_id = ?',
      [req.user.user_id]
    );
    if (users.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user: users[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
