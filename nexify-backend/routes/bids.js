const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { pool } = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { createNotification } = require('./notifications');

// POST /api/bids - Submit a bid
router.post('/', authenticateToken, requireRole('freelancer'), async (req, res) => {
  try {
    const { project_id, amount, delivery_days, cover_letter } = req.body;
    const freelancer_id = req.user.user_id;

    if (!project_id || !amount || !delivery_days || !cover_letter) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }
    if (cover_letter.length < 20) {
      return res.status(400).json({ success: false, message: 'Cover letter must be at least 20 characters' });
    }

    const [projects] = await db.execute(
      'SELECT project_id, max_bids, status, client_id FROM Projects WHERE project_id = ?',
      [project_id]
    );

    if (projects.length === 0) return res.status(404).json({ success: false, message: 'Project not found' });
    const project = projects[0];

    if (project.status !== 'open') {
      return res.status(400).json({ success: false, message: 'Project is not accepting bids' });
    }
    if (project.client_id === freelancer_id) {
      return res.status(400).json({ success: false, message: 'You cannot bid on your own project' });
    }

    const [bidCount] = await db.execute(
      'SELECT COUNT(*) as count FROM Bids WHERE project_id = ? AND status != ?',
      [project_id, 'withdrawn']
    );
    const currentBids = bidCount[0].count;

    if (currentBids >= project.max_bids) {
      return res.status(400).json({
        success: false,
        message: `Bid limit reached. This project only accepts ${project.max_bids} bids.`
      });
    }

    const [result] = await db.execute(
      'INSERT INTO Bids (project_id, freelancer_id, amount, delivery_days, cover_letter) VALUES (?, ?, ?, ?, ?)',
      [project_id, freelancer_id, amount, delivery_days, cover_letter]
    );

    // Notify client about new bid
    const [freelancer] = await db.execute('SELECT username FROM Users WHERE user_id = ?', [freelancer_id]);
    await createNotification(
      project.client_id,
      'new_bid',
      'New Bid Received!',
      `${freelancer[0].username} submitted a bid of $${amount} on your project`,
      `/projects/${project_id}`
    );

    res.status(201).json({
      success: true,
      message: 'Bid submitted successfully',
      bid_id: result.insertId,
      bids_remaining: project.max_bids - currentBids - 1
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'You have already bid on this project' });
    }
    console.error('POST /bids error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// PUT /api/bids/:id/accept - Accept a bid (client only)
// FIX: Use pool.promise().getConnection() for transactions, not db.getConnection()
router.put('/:id/accept', authenticateToken, requireRole('client', 'admin'), async (req, res) => {
  const conn = await pool.promise().getConnection();
  try {
    await conn.beginTransaction();

    const [bids] = await conn.execute(
      'SELECT b.*, p.client_id, p.project_id FROM Bids b JOIN Projects p ON b.project_id = p.project_id WHERE b.bid_id = ?',
      [req.params.id]
    );

    if (bids.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Bid not found' });
    }
    const bid = bids[0];

    if (bid.client_id !== req.user.user_id && req.user.role !== 'admin') {
      await conn.rollback();
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (bid.status !== 'pending') {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Bid is not in pending state' });
    }

    await conn.execute('UPDATE Bids SET status = ? WHERE bid_id = ?', ['accepted', req.params.id]);
    await conn.execute(
      'UPDATE Bids SET status = ? WHERE project_id = ? AND bid_id != ?',
      ['rejected', bid.project_id, req.params.id]
    );
    await conn.execute(
      'UPDATE Projects SET status = ?, accepted_bid_id = ? WHERE project_id = ?',
      ['in_progress', req.params.id, bid.project_id]
    );

    await conn.commit();
    
    // Notify freelancer about bid acceptance
    const [project] = await db.execute('SELECT title FROM Projects WHERE project_id = ?', [bid.project_id]);
    await createNotification(
      bid.freelancer_id,
      'bid_accepted',
      'Congratulations! Bid Accepted',
      `Your bid on "${project[0].title}" has been accepted! The client will contact you soon.`,
      `/dashboard`
    );
    
    res.json({ success: true, message: 'Bid accepted. Project is now in progress.' });
  } catch (err) {
    await conn.rollback();
    console.error('accept bid error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  } finally {
    conn.release();
  }
});

// PUT /api/bids/:id/reject
router.put('/:id/reject', authenticateToken, requireRole('client', 'admin'), async (req, res) => {
  try {
    const [bids] = await db.execute(
      'SELECT b.*, p.client_id FROM Bids b JOIN Projects p ON b.project_id = p.project_id WHERE b.bid_id = ?',
      [req.params.id]
    );
    if (bids.length === 0) return res.status(404).json({ success: false, message: 'Bid not found' });
    if (bids[0].client_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await db.execute('UPDATE Bids SET status = ? WHERE bid_id = ?', ['rejected', req.params.id]);
    
    // Notify freelancer about rejection
    const [project] = await db.execute(
      'SELECT p.title FROM Projects p JOIN Bids b ON p.project_id = b.project_id WHERE b.bid_id = ?',
      [req.params.id]
    );
    await createNotification(
      bids[0].freelancer_id,
      'bid_rejected',
      'Bid Not Selected',
      `Your bid on "${project[0].title}" was not selected. Keep trying!`,
      `/projects`
    );
    
    res.json({ success: true, message: 'Bid rejected' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/bids/:id - Withdraw
router.delete('/:id', authenticateToken, requireRole('freelancer'), async (req, res) => {
  try {
    const [bids] = await db.execute('SELECT * FROM Bids WHERE bid_id = ?', [req.params.id]);
    if (bids.length === 0) return res.status(404).json({ success: false, message: 'Bid not found' });
    if (bids[0].freelancer_id !== req.user.user_id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (bids[0].status === 'accepted') {
      return res.status(400).json({ success: false, message: 'Cannot withdraw an accepted bid' });
    }
    await db.execute('UPDATE Bids SET status = ? WHERE bid_id = ?', ['withdrawn', req.params.id]);
    res.json({ success: true, message: 'Bid withdrawn' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
