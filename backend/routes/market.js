const express = require('express');
const router = express.Router();

// Market indices and market overview data
// Mock data - will be replaced with real API in Phase 3

// Market Indices
const marketIndices = {
  nifty50: {
    name: 'Nifty 50',
    value: 22123.65,
    change: 156.30,
    changePercent: 0.71,
    high: 22145.80,
    low: 22012.40,
  },
  sensex: {
    name: 'BSE Sensex',
    value: 72832.45,
    change: 523.15,
    changePercent: 0.72,
    high: 72901.20,
    low: 72456.30,
  },
  bankNifty: {
    name: 'Bank Nifty',
    value: 47234.50,
    change: 234.60,
    changePercent: 0.50,
    high: 47345.80,
    low: 47012.30,
  },
  niftyIT: {
    name: 'Nifty IT',
    value: 34567.89,
    change: -123.45,
    changePercent: -0.36,
    high: 34789.20,
    low: 34512.30,
  },
};

// Import mockStocks from stocks route
const { mockStocks } = require('./stocks');

// Top Gainers/Losers (mock data)
const getTopGainersLosers = () => {
  const allStocks = mockStocks || [];
  
  const sortedByGain = [...allStocks].sort((a, b) => b.changePercent - a.changePercent);
  const sortedByLoss = [...allStocks].sort((a, b) => a.changePercent - b.changePercent);
  
  return {
    gainers: sortedByGain.slice(0, 10),
    losers: sortedByLoss.slice(0, 10),
  };
};

// High Volume Stocks
const getHighVolumeStocks = () => {
  const allStocks = mockStocks || [];
  return [...allStocks].sort((a, b) => b.volume - a.volume).slice(0, 10);
};

// 52 Week High/Low
const get52WeekHighLow = () => {
  const allStocks = mockStocks || [];
  
  const near52WeekHigh = allStocks
    .filter(stock => {
      const percentFromHigh = ((stock.price - stock.high52Week) / stock.high52Week) * 100;
      return percentFromHigh > -5 && percentFromHigh < 0; // Within 5% of 52-week high
    })
    .sort((a, b) => {
      const aPercent = ((a.price - a.high52Week) / a.high52Week) * 100;
      const bPercent = ((b.price - b.high52Week) / b.high52Week) * 100;
      return aPercent - bPercent;
    })
    .slice(0, 10);
  
  const near52WeekLow = allStocks
    .filter(stock => {
      const percentFromLow = ((stock.price - stock.low52Week) / stock.low52Week) * 100;
      return percentFromLow > 0 && percentFromLow < 5; // Within 5% of 52-week low
    })
    .sort((a, b) => {
      const aPercent = ((a.price - a.low52Week) / a.low52Week) * 100;
      const bPercent = ((b.price - b.low52Week) / b.low52Week) * 100;
      return aPercent - bPercent;
    })
    .slice(0, 10);
  
  return {
    near52WeekHigh,
    near52WeekLow,
  };
};

// @route   GET /api/market/indices
// @desc    Get market indices (Nifty, Sensex, etc.)
// @access  Public
router.get('/indices', async (req, res) => {
  try {
    res.json({
      success: true,
      data: marketIndices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/market/gainers-losers
// @desc    Get top gainers and losers
// @access  Public
router.get('/gainers-losers', async (req, res) => {
  try {
    const data = getTopGainersLosers();
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/market/high-volume
// @desc    Get high volume stocks
// @access  Public
router.get('/high-volume', async (req, res) => {
  try {
    const data = getHighVolumeStocks();
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/market/52week
// @desc    Get 52 week high/low stocks
// @access  Public
router.get('/52week', async (req, res) => {
  try {
    const data = get52WeekHighLow();
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/market/overview
// @desc    Get complete market overview
// @access  Public
router.get('/overview', async (req, res) => {
  try {
    const data = {
      indices: marketIndices,
      ...getTopGainersLosers(),
      highVolume: getHighVolumeStocks(),
      ...get52WeekHighLow(),
    };
    
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

