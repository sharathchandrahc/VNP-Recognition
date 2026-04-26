const express = require('express');
const router = express.Router();
const multer = require('multer');
const { pool } = require('../db/database');

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// POST scan image — uses Claude Vision if API key provided, else returns plate for frontend OCR
router.post('/scan', upload.single('image'), async (req, res) => {
  try {
    const { plate_number, snapshot_data } = req.body;

    // If plate already detected by frontend Tesseract, just do the lookup
    if (plate_number) {
      return await lookupAndLog(plate_number, snapshot_data, res);
    }

    // If image uploaded and ANTHROPIC_API_KEY exists, use Claude Vision
    if (req.file && process.env.ANTHROPIC_API_KEY) {
      const base64Image = req.file.buffer.toString('base64');
      const mimeType = req.file.mimetype;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 200,
          messages: [{
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: mimeType, data: base64Image }
              },
              {
                type: 'text',
                text: 'Extract ONLY the licence/license plate number from this image. Return ONLY the plate number text, nothing else. If no plate is visible, return "UNDETECTED".'
              }
            ]
          }]
        })
      });

      const data = await response.json();
      const detectedPlate = data.content?.[0]?.text?.trim().toUpperCase() || 'UNDETECTED';

      if (detectedPlate === 'UNDETECTED') {
        return res.json({ success: true, detected_plate: null, status: 'error', message: 'No plate detected' });
      }

      return await lookupAndLog(detectedPlate, snapshot_data, res);
    }

    res.status(400).json({ success: false, error: 'No plate number or image provided' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

async function lookupAndLog(plate, snapshotData, res) {
  const cleanPlate = plate.toUpperCase().replace(/\s/g, '');

  // Check vehicle in DB
  const { rows } = await pool.query(
    'SELECT * FROM vehicles WHERE UPPER(REPLACE(plate_number, \' \', \'\')) = $1 AND is_active = true',
    [cleanPlate]
  );

  const found = rows.length > 0;
  const vehicle = found ? rows[0] : null;
  const status = found ? 'authorized' : 'denied';

  // Save log
  const logResult = await pool.query(
    `INSERT INTO scan_logs (detected_plate, matched_vehicle_id, status, snapshot_url)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [cleanPlate, vehicle?.id || null, status, snapshotData || null]
  );

  res.json({
    success: true,
    detected_plate: cleanPlate,
    status,
    vehicle: vehicle || null,
    log_id: logResult.rows[0].id
  });
}

module.exports = router;
