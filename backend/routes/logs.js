const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');

// GET all logs with vehicle details
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;
    const { rows } = await pool.query(
      `SELECT
        l.*,
        v.owner_name,
        v.house_number,
        v.mobile,
        v.vehicle_type,
        v.photo_url as vehicle_photo
       FROM scan_logs l
       LEFT JOIN vehicles v ON l.matched_vehicle_id = v.id
       ORDER BY l.scanned_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const count = await pool.query('SELECT COUNT(*) FROM scan_logs');
    res.json({ success: true, data: rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create scan log
router.post('/', async (req, res) => {
  const { detected_plate, matched_vehicle_id, status, snapshot_url, guard_note } = req.body;
  if (!detected_plate || !status) {
    return res.status(400).json({ success: false, error: 'detected_plate and status are required' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO scan_logs (detected_plate, matched_vehicle_id, status, snapshot_url, guard_note)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [detected_plate.toUpperCase(), matched_vehicle_id || null, status, snapshot_url || null, guard_note || null]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET stats summary
router.get('/stats', async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        COUNT(*) as total_scans,
        SUM(CASE WHEN status = 'authorized' THEN 1 ELSE 0 END) as authorized,
        SUM(CASE WHEN status = 'denied' THEN 1 ELSE 0 END) as denied,
        SUM(CASE WHEN DATE(scanned_at) = CURRENT_DATE THEN 1 ELSE 0 END) as today
      FROM scan_logs
    `);
    res.json({ success: true, data: stats.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE single log
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM scan_logs WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Log deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
