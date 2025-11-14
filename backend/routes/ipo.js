const express = require('express');
const router = express.Router();
const { fetchIPOData, fetchGMP } = require('../services/dataProviders');

// @route   GET /api/ipo
// @desc    Get all upcoming IPOs with real-time GMP
// @access  Public
router.get('/', async (req, res) => {
  try {
    const ipoData = await fetchIPOData();
    
    res.json({
      success: true,
      data: ipoData,
      count: ipoData.length,
      message: 'Upcoming IPOs with real-time GMP data',
    });
  } catch (error) {
    console.error('IPO Route Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/ipo/:symbol
// @desc    Get specific IPO details with GMP
// @access  Public
router.get('/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    const ipoData = await fetchIPOData();
    
    const ipo = ipoData.find(item => item.symbol === symbol);
    
    if (!ipo) {
      return res.status(404).json({
        success: false,
        message: 'IPO not found',
      });
    }
    
    // Fetch latest GMP
    const latestGMP = await fetchGMP(symbol);
    if (latestGMP) {
      ipo.gmp = latestGMP;
    }
    
    res.json({
      success: true,
      data: ipo,
    });
  } catch (error) {
    console.error('IPO Detail Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/ipo/gmp/:symbol
// @desc    Get real-time GMP for specific IPO
// @access  Public
router.get('/gmp/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    const gmp = await fetchGMP(symbol);
    
    if (!gmp) {
      return res.status(404).json({
        success: false,
        message: 'GMP data not available',
      });
    }
    
    res.json({
      success: true,
      data: gmp,
    });
  } catch (error) {
    console.error('GMP Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

