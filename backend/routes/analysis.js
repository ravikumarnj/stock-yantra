const express = require('express');
const router = express.Router();
const { performAIAnalysis } = require('../services/aiAnalysis');
const { mockStocks } = require('./stocks');

// Mock analysis routes for Phase 2 (will be implemented in Phase 5)

// @route   GET /api/analysis/:symbol
// @desc    Get stock analysis
// @access  Public
router.get('/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();

    // Mock analysis data
    const analysis = {
      symbol: symbol,
      recommendation: ['Buy', 'Hold', 'Sell'][Math.floor(Math.random() * 3)],
      targetPrice: (Math.random() * 200 + 100).toFixed(2),
      sentiment: ['Positive', 'Neutral', 'Negative'][Math.floor(Math.random() * 3)],
      summary: `Analysis for ${symbol}: This is mock analysis data. Real AI-powered analysis will be available in Phase 5.`,
      technicalIndicators: {
        rsi: (Math.random() * 100).toFixed(2),
        macd: (Math.random() * 10 - 5).toFixed(2),
        movingAverage: (Math.random() * 200 + 100).toFixed(2),
      },
    };

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/analysis/sentiment/:symbol
// @desc    Get sentiment analysis
// @access  Public
router.get('/sentiment/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();

    // Mock sentiment data
    const sentiment = {
      symbol: symbol,
      overall: ['Positive', 'Neutral', 'Negative'][Math.floor(Math.random() * 3)],
      score: (Math.random() * 2 - 1).toFixed(2), // -1 to 1
      confidence: (Math.random() * 0.5 + 0.5).toFixed(2), // 0.5 to 1.0
      breakdown: {
        news: (Math.random() * 2 - 1).toFixed(2),
        social: (Math.random() * 2 - 1).toFixed(2),
        analyst: (Math.random() * 2 - 1).toFixed(2),
      },
    };

    res.json({
      success: true,
      data: sentiment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/analysis/ai/:symbol
// @desc    Get AI-powered comprehensive analysis (7-day news, financial health, recommendations)
// @access  Public
router.get('/ai/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    
    // Find stock data
    const stock = mockStocks.find(s => s.symbol === symbol);
    
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found',
      });
    }
    
    // Perform AI analysis
    const result = await performAIAnalysis(stock);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.error || 'Analysis failed',
      });
    }
    
    res.json({
      success: true,
      data: result.analysis,
    });
  } catch (error) {
    console.error('AI Analysis Route Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

