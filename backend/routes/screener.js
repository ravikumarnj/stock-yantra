const express = require('express');
const router = express.Router();
const { mockStocks } = require('./stocks');

// Stock Screener - Filter stocks based on various criteria
// Inspired by Stock Edge's 400+ screeners

// @route   GET /api/screener
// @desc    Screen stocks based on filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      minPrice,
      maxPrice,
      minChangePercent,
      maxChangePercent,
      minVolume,
      minMarketCap,
      maxPE,
      minPE,
      minDividendYield,
      sector,
      sortBy = 'changePercent',
      sortOrder = 'desc',
      limit = 50,
    } = req.query;
    
    let filteredStocks = [...mockStocks];
    
    // Price filter
    if (minPrice) {
      filteredStocks = filteredStocks.filter(s => s.price >= parseFloat(minPrice));
    }
    if (maxPrice) {
      filteredStocks = filteredStocks.filter(s => s.price <= parseFloat(maxPrice));
    }
    
    // Change percentage filter
    if (minChangePercent) {
      filteredStocks = filteredStocks.filter(s => s.changePercent >= parseFloat(minChangePercent));
    }
    if (maxChangePercent) {
      filteredStocks = filteredStocks.filter(s => s.changePercent <= parseFloat(maxChangePercent));
    }
    
    // Volume filter
    if (minVolume) {
      filteredStocks = filteredStocks.filter(s => s.volume >= parseInt(minVolume));
    }
    
    // P/E Ratio filter
    if (minPE) {
      filteredStocks = filteredStocks.filter(s => s.peRatio >= parseFloat(minPE));
    }
    if (maxPE) {
      filteredStocks = filteredStocks.filter(s => s.peRatio <= parseFloat(maxPE));
    }
    
    // Dividend Yield filter
    if (minDividendYield) {
      filteredStocks = filteredStocks.filter(s => s.dividendYield >= parseFloat(minDividendYield));
    }
    
    // Sort
    filteredStocks.sort((a, b) => {
      let aVal = a[sortBy] || 0;
      let bVal = b[sortBy] || 0;
      
      if (sortOrder === 'desc') {
        return bVal - aVal;
      } else {
        return aVal - bVal;
      }
    });
    
    // Limit
    filteredStocks = filteredStocks.slice(0, parseInt(limit));
    
    res.json({
      success: true,
      data: filteredStocks,
      count: filteredStocks.length,
      total: mockStocks.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/screener/presets
// @desc    Get predefined screener presets
// @access  Public
router.get('/presets', async (req, res) => {
  try {
    const presets = [
      {
        id: 'top-gainers',
        name: 'Top Gainers',
        description: 'Stocks with highest percentage gain today',
        filters: { sortBy: 'changePercent', sortOrder: 'desc', limit: 20 },
      },
      {
        id: 'top-losers',
        name: 'Top Losers',
        description: 'Stocks with highest percentage loss today',
        filters: { sortBy: 'changePercent', sortOrder: 'asc', limit: 20 },
      },
      {
        id: 'high-volume',
        name: 'High Volume',
        description: 'Stocks with highest trading volume',
        filters: { sortBy: 'volume', sortOrder: 'desc', limit: 20 },
      },
      {
        id: 'low-pe',
        name: 'Low P/E Ratio',
        description: 'Stocks with low price-to-earnings ratio',
        filters: { sortBy: 'peRatio', sortOrder: 'asc', maxPE: 20, limit: 20 },
      },
      {
        id: 'high-dividend',
        name: 'High Dividend Yield',
        description: 'Stocks with high dividend yield',
        filters: { sortBy: 'dividendYield', sortOrder: 'desc', minDividendYield: 1, limit: 20 },
      },
      {
        id: 'momentum',
        name: 'Momentum Stocks',
        description: 'Stocks with strong positive momentum',
        filters: { minChangePercent: 1, sortBy: 'changePercent', sortOrder: 'desc', limit: 20 },
      },
      {
        id: 'oversold',
        name: 'Oversold Stocks',
        description: 'Stocks that may be oversold',
        filters: { maxChangePercent: -2, sortBy: 'changePercent', sortOrder: 'asc', limit: 20 },
      },
    ];
    
    res.json({
      success: true,
      data: presets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

