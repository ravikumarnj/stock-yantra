const express = require('express');
const router = express.Router();
const { fetchQuarterlyResults } = require('../services/dataProviders');

// @route   GET /api/quarterly-results
// @desc    Get quarterly results calendar (past 1 month + next 1 month)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const results = await fetchQuarterlyResults();
    
    res.json({
      success: true,
      data: results,
      message: 'Quarterly results calendar fetched successfully',
    });
  } catch (error) {
    console.error('Quarterly Results Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
});

// @route   GET /api/quarterly-results/:date
// @desc    Get quarterly results for a specific date
// @access  Public
router.get('/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const results = await fetchQuarterlyResults();
    
    // Filter results for specific date
    const dateResults = results.resultsByDate[date] || [];
    
    res.json({
      success: true,
      data: {
        date,
        results: dateResults,
      },
    });
  } catch (error) {
    console.error('Quarterly Results Date Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

