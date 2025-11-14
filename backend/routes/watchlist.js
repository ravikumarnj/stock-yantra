const express = require('express');
const router = express.Router();

// Mock watchlist routes for Phase 2 (will be implemented in Phase 4)
// Note: This uses in-memory storage. Data will be lost on server restart.

// In-memory storage (will be replaced with MongoDB in Phase 4)
let watchlists = {};

// Helper to get user ID from token (mock for now)
const getUserId = (req) => {
  // In Phase 3, this will extract user ID from JWT token
  return 'user-1'; // Mock user ID
};

// @route   GET /api/watchlist
// @desc    Get user's watchlist
// @access  Private
router.get('/', async (req, res) => {
  try {
    const userId = getUserId(req);
    const watchlist = watchlists[userId] || [];

    res.json({
      success: true,
      data: watchlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/watchlist
// @desc    Add stock to watchlist
// @access  Private
router.post('/', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({
        success: false,
        message: 'Stock symbol is required',
      });
    }

    if (!watchlists[userId]) {
      watchlists[userId] = [];
    }

    // Check if already in watchlist
    const exists = watchlists[userId].some(
      (item) => (item.symbol || item) === symbol.toUpperCase()
    );

    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Stock already in watchlist',
      });
    }

    watchlists[userId].push({ symbol: symbol.toUpperCase(), addedAt: new Date() });

    res.status(201).json({
      success: true,
      data: watchlists[userId],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/watchlist/:symbol
// @desc    Remove stock from watchlist
// @access  Private
router.delete('/:symbol', async (req, res) => {
  try {
    const userId = getUserId(req);
    const symbol = req.params.symbol.toUpperCase();

    if (!watchlists[userId]) {
      watchlists[userId] = [];
    }

    watchlists[userId] = watchlists[userId].filter(
      (item) => (item.symbol || item) !== symbol
    );

    res.json({
      success: true,
      data: watchlists[userId],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

