const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/users/stats/overview  (must be before /:id)
router.get('/stats/overview', async (req, res) => {
  try {
    const [[userCount]] = await db.execute('SELECT COUNT(*) as count FROM Users');
    const [[projectCount]] = await db.execute('SELECT COUNT(*) as count FROM Projects');
    const [[completedCount]] = await db.execute("SELECT COUNT(*) as count FROM Projects WHERE status = 'completed'");
    const [[openCount]] = await db.execute("SELECT COUNT(*) as count FROM Projects WHERE status = 'open'");
    res.json({
      success: true,
      stats: {
        total_users: userCount.count,
        total_projects: projectCount.count,
        completed_projects: completedCount.count,
        open_projects: openCount.count
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/users — list freelancers
router.get('/', async (req, res) => {
  try {
    const { role = 'freelancer', search } = req.query;
    let query = `
      SELECT u.user_id, u.username, u.avatar_url, u.bio, u.location,
        u.hourly_rate, u.is_verified,
        d.rating, d.completed_projects, d.experience_years
      FROM Users u
      LEFT JOIN Developer d ON u.user_id = d.user_id
      WHERE u.role = ?
    `;
    const params = [role];
    if (search) {
      query += ' AND (u.username LIKE ? OR u.bio LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    query += ' ORDER BY d.rating DESC LIMIT 20';
    const [users] = await db.execute(query, params);
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const [users] = await db.execute(`
      SELECT u.user_id, u.username, u.email, u.role, u.avatar_url, u.bio,
        u.location, u.hourly_rate, u.is_verified, u.created_at,
        d.experience_years, d.rating, d.total_reviews, d.completed_projects,
        d.portfolio_url, d.github_url, d.linkedin_url,
        c.company_name, c.industry, c.total_projects_posted
      FROM Users u
      LEFT JOIN Developer d ON u.user_id = d.user_id
      LEFT JOIN Client c ON u.user_id = c.user_id
      WHERE u.user_id = ?
    `, [req.params.id]);

    if (users.length === 0) return res.status(404).json({ success: false, message: 'User not found' });

    let skills = [];
    if (users[0].role === 'freelancer') {
      const [devResult] = await db.execute('SELECT developer_id FROM Developer WHERE user_id = ?', [users[0].user_id]);
      if (devResult.length > 0) {
        const [skillsResult] = await db.execute(`
          SELECT s.skill_name, s.category, ds.proficiency
          FROM Skills s JOIN DeveloperSkills ds ON s.skill_id = ds.skill_id
          WHERE ds.developer_id = ?
        `, [devResult[0].developer_id]);
        skills = skillsResult;
      }
    }

    res.json({ success: true, user: { ...users[0], skills } });
  } catch (err) {
    console.error('GET /users/:id error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// PUT /api/users/:id — Update profile
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.user_id !== parseInt(req.params.id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { bio, location, hourly_rate, portfolio_url, github_url, linkedin_url, company_name } = req.body;

    await db.execute(
      'UPDATE Users SET bio = ?, location = ?, hourly_rate = ? WHERE user_id = ?',
      [bio || null, location || null, hourly_rate || null, req.params.id]
    );

    if (req.user.role === 'freelancer') {
      await db.execute(
        'UPDATE Developer SET portfolio_url = ?, github_url = ?, linkedin_url = ? WHERE user_id = ?',
        [portfolio_url || null, github_url || null, linkedin_url || null, req.params.id]
      );
    } else if (req.user.role === 'client') {
      await db.execute('UPDATE Client SET company_name = ? WHERE user_id = ?', [company_name || null, req.params.id]);
    }

    res.json({ success: true, message: 'Profile updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
