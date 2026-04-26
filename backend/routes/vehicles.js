const express = require('express');
const router = express.Router();
const { pool } = require('../db/database');

// GET all vehicles
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM vehicles ORDER BY created_at DESC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single vehicle by plate
router.get('/check/:plate', async (req, res) => {
  try {
    const plate = req.params.plate.toUpperCase().replace(/\s/g, '');
    const { rows } = await pool.query(
      'SELECT * FROM vehicles WHERE UPPER(REPLACE(plate_number, \' \', \'\')) = $1 AND is_active = true',
      [plate]
    );
    if (rows.length > 0) {
      res.json({ success: true, found: true, vehicle: rows[0] });
    } else {
      res.json({ success: true, found: false, vehicle: null });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST add new vehicle
router.post('/', async (req, res) => {
  const { plate_number, owner_name, house_number, mobile, vehicle_type, photo_url } = req.body;
  if (!plate_number) return res.status(400).json({ success: false, error: 'Plate number is required' });

  try {
    const { rows } = await pool.query(
      `INSERT INTO vehicles (plate_number, owner_name, house_number, mobile, vehicle_type, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [plate_number.toUpperCase(), owner_name, house_number, mobile, vehicle_type, photo_url]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      res.status(409).json({ success: false, error: 'Plate number already exists' });
    } else {
      res.status(500).json({ success: false, error: err.message });
    }
  }
});

// PUT update vehicle
router.put('/:id', async (req, res) => {
  const { plate_number, owner_name, house_number, mobile, vehicle_type, photo_url, is_active } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE vehicles SET
        plate_number = COALESCE($1, plate_number),
        owner_name = COALESCE($2, owner_name),
        house_number = COALESCE($3, house_number),
        mobile = COALESCE($4, mobile),
        vehicle_type = COALESCE($5, vehicle_type),
        photo_url = COALESCE($6, photo_url),
        is_active = COALESCE($7, is_active),
        updated_at = NOW()
       WHERE id = $8 RETURNING *`,
      [plate_number?.toUpperCase(), owner_name, house_number, mobile, vehicle_type, photo_url, is_active, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, error: 'Vehicle not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE vehicle
router.delete('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'DELETE FROM vehicles WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, error: 'Vehicle not found' });
    res.json({ success: true, message: 'Vehicle deleted', data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
