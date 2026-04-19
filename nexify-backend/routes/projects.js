const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// ⚠️  CRITICAL: /my/projects MUST come before /:id
// Otherwise Express matches "my" as the :id param

// GET /api/projects/my/projects - Get current user's projects (MUST BE FIRST)
router.get('/', async (req, res) => {
  try {
    let { category, status, search, page = 1, limit = 10 } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, u.username as client_name, u.avatar_url as client_avatar,
      (SELECT COUNT(*) FROM Bids b WHERE b.project_id = p.project_id) as bid_count,
      (p.max_bids - (SELECT COUNT(*) FROM Bids b WHERE b.project_id = p.project_id)) as bids_remaining
      FROM Projects p
      JOIN Users u ON p.client_id = u.user_id
      WHERE 1=1
    `;

    let params = [];

    if (category && category !== 'All') {
      query += ` AND p.category = ?`;
      params.push(category);
    }

    if (status && status !== 'All') {
      query += ` AND p.status = ?`;
      params.push(status);
    }

    if (search) {
      query += ` AND (p.title LIKE ? OR p.description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY p.created_at DESC LIMIT ${limit} OFFSET ${offset}`;

    const [projects] = await db.execute(query, params);

    res.json({
      success: true,
      projects
    });

  } catch (err) {
    console.error('GET /projects error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: err.message
    });
  }
});

// GET /api/projects - List all projects (public, no auth needed)
router.get('/', async (req, res) => {
  try {
    const { category, status, search, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = `
      SELECT p.*, u.username as client_name, u.avatar_url as client_avatar,
        (SELECT COUNT(*) FROM Bids b WHERE b.project_id = p.project_id) as bid_count,
        (p.max_bids - (SELECT COUNT(*) FROM Bids b WHERE b.project_id = p.project_id)) as bids_remaining
      FROM Projects p
      JOIN Users u ON p.client_id = u.user_id
      WHERE 1=1
    `;
    const params = [];
    const countParams = [];

    if (category) {
      query += ' AND p.category = ?';
      params.push(category);
      countParams.push(category);
    }
    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
      countParams.push(status);
    }
    if (search) {
      query += ' AND (p.title LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
      countParams.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [projects] = await db.execute(query, params);

    // Separate count query with its own params
    let countQuery = 'SELECT COUNT(*) as total FROM Projects WHERE 1=1';
    if (category) countQuery += ' AND category = ?';
    if (status) countQuery += ' AND status = ?';
    if (search) countQuery += ' AND (title LIKE ? OR description LIKE ?)';
    const [countResult] = await db.execute(countQuery, countParams);

    res.json({
      success: true,
      projects,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('GET /projects error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/projects/:id - Get single project
router.get('/:id', async (req, res) => {
  try {
    const [projects] = await db.execute(`
      SELECT p.*, u.username as client_name, u.avatar_url as client_avatar,
        u.location as client_location,
        (SELECT COUNT(*) FROM Bids b WHERE b.project_id = p.project_id) as bid_count,
        (p.max_bids - (SELECT COUNT(*) FROM Bids b WHERE b.project_id = p.project_id)) as bids_remaining
      FROM Projects p
      JOIN Users u ON p.client_id = u.user_id
      WHERE p.project_id = ?
    `, [req.params.id]);

    if (projects.length === 0) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const [skills] = await db.execute(`
      SELECT s.skill_name, s.category FROM Skills s
      JOIN ProjectSkills ps ON s.skill_id = ps.skill_id
      WHERE ps.project_id = ?
    `, [req.params.id]);

    res.json({ success: true, project: { ...projects[0], skills } });
  } catch (err) {
    console.error('GET /projects/:id error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// POST /api/projects - Create project (client only)
router.post('/', authenticateToken, requireRole('client', 'admin'), async (req, res) => {
  try {
    const { title, description, budget_min, budget_max, deadline, max_bids, category, skill_ids } = req.body;

    if (!title || !description || !budget_min || !budget_max) {
      return res.status(400).json({ success: false, message: 'title, description, budget_min, budget_max are required' });
    }
    if (parseFloat(budget_min) > parseFloat(budget_max)) {
      return res.status(400).json({ success: false, message: 'budget_min cannot exceed budget_max' });
    }

    const [result] = await db.execute(
      'INSERT INTO Projects (client_id, title, description, budget_min, budget_max, deadline, max_bids, category, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.user_id, title, description, budget_min, budget_max, deadline || null, max_bids || 6, category || null, 'open']
    );

    const projectId = result.insertId;

    if (skill_ids && skill_ids.length > 0) {
      for (const sid of skill_ids) {
        await db.execute('INSERT IGNORE INTO ProjectSkills (project_id, skill_id) VALUES (?, ?)', [projectId, sid]);
      }
    }

    // Update client project count
    await db.execute(
      'UPDATE Client SET total_projects_posted = total_projects_posted + 1 WHERE user_id = ?',
      [req.user.user_id]
    );

    res.status(201).json({ success: true, message: 'Project created', project_id: projectId });
  } catch (err) {
    console.error('POST /projects error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/projects/:id/bids - Get bids for a project
router.get('/:id/bids', authenticateToken, async (req, res) => {
  try {
    const [project] = await db.execute('SELECT client_id FROM Projects WHERE project_id = ?', [req.params.id]);
    if (project.length === 0) return res.status(404).json({ success: false, message: 'Project not found' });

    if (req.user.role !== 'admin' && project[0].client_id !== req.user.user_id) {
      const [myBid] = await db.execute(
        'SELECT b.*, u.username, u.avatar_url FROM Bids b JOIN Users u ON b.freelancer_id = u.user_id WHERE b.project_id = ? AND b.freelancer_id = ?',
        [req.params.id, req.user.user_id]
      );
      return res.json({ success: true, bids: myBid });
    }

    const [bids] = await db.execute(`
      SELECT b.*, u.username, u.avatar_url, u.location,
        d.rating, d.completed_projects, d.experience_years
      FROM Bids b
      JOIN Users u ON b.freelancer_id = u.user_id
      LEFT JOIN Developer d ON u.user_id = d.user_id
      WHERE b.project_id = ?
      ORDER BY b.created_at ASC
    `, [req.params.id]);

    res.json({ success: true, bids });
  } catch (err) {
    console.error('GET /:id/bids error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// PUT /api/projects/:id/status
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const [project] = await db.execute('SELECT client_id FROM Projects WHERE project_id = ?', [req.params.id]);
    if (project.length === 0) return res.status(404).json({ success: false, message: 'Project not found' });
    if (project[0].client_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await db.execute('UPDATE Projects SET status = ? WHERE project_id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
