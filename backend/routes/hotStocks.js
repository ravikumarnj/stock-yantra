const express = require('express');
const router = express.Router();
const { identifyHotStocks, enhanceStockData } = require('../services/hotStocksAnalysis');
const { mockStocks } = require('./stocks');
const { getAllStocksRealTime } = require('../services/dataProviders');

// @route   GET /api/hot-stocks
// @desc    Get hot SMALL CAP stocks recommended by platform (USP feature) with real-time data
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { realtime = 'true' } = req.query;
    
    let stocksToAnalyze = mockStocks;
    
    // ALWAYS fetch real-time data for hot stocks (USP feature)
    if (realtime === 'true') {
      try {
        const symbols = mockStocks.map(s => s.symbol);
        const realTimeStocks = await getAllStocksRealTime(symbols);
        
        // Merge real-time data with mock stocks
        stocksToAnalyze = mockStocks.map(mockStock => {
          const realTimeStock = realTimeStocks.find(rt => rt.symbol === mockStock.symbol);
          if (realTimeStock) {
            // Merge, prioritizing real-time data
            return { 
              ...mockStock, 
              ...realTimeStock,
              // Ensure market cap is available for small cap filtering
              marketCap: realTimeStock.marketCap || mockStock.marketCap,
            };
          }
          return mockStock;
        });
      } catch (error) {
        console.error('Real-time data fetch failed:', error.message);
        // Continue with mock data but log warning
      }
    }
    
    // Identify hot SMALL CAP stocks using financial formulas
    const result = identifyHotStocks(stocksToAnalyze);
    
    res.json({
      success: true,
      data: result,
      realTime: realtime === 'true',
      message: 'Hot SMALL CAP stocks identified based on Big Money Activity, Position Build-ups, Great Results, and Excellent Business Model',
      focus: 'Small Cap Stocks Only - Real-time market data during market hours',
    });
  } catch (error) {
    console.error('Hot Stocks Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/hot-stocks/:symbol
// @desc    Get detailed analysis for a specific hot stock
// @access  Public
router.get('/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    
    // Find stock
    const stock = mockStocks.find(s => s.symbol === symbol);
    
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found',
      });
    }
    
    // Enhance with financial data
    const enhancedStock = enhanceStockData(stock);
    
    // Get hot stocks to check if this is a hot stock
    const { hotStocks } = identifyHotStocks(mockStocks);
    const hotStock = hotStocks.find(s => s.symbol === symbol);
    
    if (!hotStock) {
      return res.json({
        success: true,
        data: {
          stock: enhancedStock,
          isHotStock: false,
          message: 'This stock does not meet our hot stock criteria',
        },
      });
    }
    
    res.json({
      success: true,
      data: {
        stock: enhancedStock,
        hotStock: {
          score: hotStock.hotScore,
          expectedReturns: hotStock.expectedReturns,
          orderBookData: enhancedStock.orderBookData,
          financialMetrics: {
            roe: enhancedStock.roe,
            roce: enhancedStock.roce,
            pegRatio: enhancedStock.pegRatio,
            debtToEquity: enhancedStock.debtToEquity,
            currentRatio: enhancedStock.currentRatio,
            earningsGrowth: enhancedStock.earningsGrowth,
            revenueGrowth: enhancedStock.revenueGrowth,
          },
          ownership: {
            promoterHolding: enhancedStock.promoterHolding,
            institutionalHolding: enhancedStock.institutionalHolding,
            fiiHolding: enhancedStock.orderBookData.fiiBuying > 0 ? 'Buying' : 'Neutral',
            diiHolding: enhancedStock.orderBookData.diiBuying > 0 ? 'Buying' : 'Neutral',
          },
        },
        isHotStock: true,
      },
    });
  } catch (error) {
    console.error('Hot Stock Detail Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

