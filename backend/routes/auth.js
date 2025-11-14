const express = require('express');
const router = express.Router();

// Mock auth routes for Phase 2 (will be implemented in Phase 3)

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    // Mock response - will be implemented in Phase 3
    const token = 'mock-jwt-token-' + Date.now();
    const user = {
      id: '1',
      name: req.body.name,
      email: req.body.email,
    };
    res.status(201).json({
      success: true,
      data: {
        token,
        user,
      },
      token, // Also include at root level for compatibility
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    // Mock response - will be implemented in Phase 3
    const token = 'mock-jwt-token-' + Date.now();
    const user = {
      id: '1',
      name: 'Demo User',
      email: req.body.email,
    };
    res.json({
      success: true,
      data: {
        token,
        user,
      },
      token, // Also include at root level for compatibility
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', async (req, res) => {
  try {
    // Mock response - will be implemented in Phase 3
    res.json({
      success: true,
      data: {
        id: '1',
        name: 'Demo User',
        email: 'demo@example.com',
      },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Not authorized',
    });
  }
});

module.exports = router;

