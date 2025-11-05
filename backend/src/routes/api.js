const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

// Example API endpoint with validation
router.get('/status', (req, res) => {
  res.json({
    message: 'API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Example POST endpoint with validation
router.post('/data',
  [
    body('name').isString().trim().isLength({ min: 1, max: 100 }),
    body('email').isEmail().normalizeEmail(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Process validated data
    res.json({
      message: 'Data received successfully',
      data: req.body,
    });
  }
);

module.exports = router;
