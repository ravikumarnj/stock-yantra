const express = require('express');
const router = express.Router();
const { fetchFinancialData, getAllStocksRealTime } = require('../services/dataProviders');

// Stock routes with real-time data integration

// Indian Stock Market Data (NSE/BSE)
// Prices in INR, updated with realistic current market data
const mockStocks = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd',
    price: 2456.75,
    change: 32.50,
    changePercent: 1.34,
    volume: 8523456,
    marketCap: '16.6L Cr',
    peRatio: 28.2,
    dividendYield: 0.35,
    high52Week: 2856.15,
    low52Week: 2234.50,
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services Ltd',
    price: 3845.20,
    change: -45.30,
    changePercent: -1.16,
    volume: 1234567,
    marketCap: '14.1L Cr',
    peRatio: 32.5,
    dividendYield: 1.2,
    high52Week: 4125.00,
    low52Week: 3156.80,
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    price: 1689.45,
    change: 12.75,
    changePercent: 0.76,
    volume: 2345678,
    marketCap: '12.8L Cr',
    peRatio: 18.9,
    dividendYield: 1.1,
    high52Week: 1756.90,
    low52Week: 1523.40,
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd',
    price: 1523.60,
    change: 28.40,
    changePercent: 1.90,
    volume: 3456789,
    marketCap: '6.3L Cr',
    peRatio: 27.8,
    dividendYield: 2.1,
    high52Week: 1689.50,
    low52Week: 1345.20,
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd',
    price: 1023.85,
    change: -8.25,
    changePercent: -0.80,
    volume: 4567890,
    marketCap: '7.2L Cr',
    peRatio: 16.5,
    dividendYield: 0.8,
    high52Week: 1123.60,
    low52Week: 923.45,
  },
  {
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel Ltd',
    price: 1234.50,
    change: 18.90,
    changePercent: 1.55,
    volume: 5678901,
    marketCap: '6.9L Cr',
    peRatio: 58.3,
    dividendYield: 0.3,
    high52Week: 1345.80,
    low52Week: 1023.20,
  },
  {
    symbol: 'HINDUNILVR',
    name: 'Hindustan Unilever Ltd',
    price: 2567.30,
    change: 15.60,
    changePercent: 0.61,
    volume: 6789012,
    marketCap: '6.0L Cr',
    peRatio: 62.4,
    dividendYield: 1.4,
    high52Week: 2789.50,
    low52Week: 2345.60,
  },
  {
    symbol: 'ITC',
    name: 'ITC Ltd',
    price: 456.75,
    change: 5.25,
    changePercent: 1.16,
    volume: 7890123,
    marketCap: '5.7L Cr',
    peRatio: 24.8,
    dividendYield: 3.2,
    high52Week: 489.30,
    low52Week: 412.50,
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    price: 678.90,
    change: -3.45,
    changePercent: -0.51,
    volume: 8901234,
    marketCap: '6.1L Cr',
    peRatio: 12.3,
    dividendYield: 0.9,
    high52Week: 725.60,
    low52Week: 612.30,
  },
  {
    symbol: 'KOTAKBANK',
    name: 'Kotak Mahindra Bank Ltd',
    price: 1789.25,
    change: 22.10,
    changePercent: 1.25,
    volume: 9012345,
    marketCap: '3.5L Cr',
    peRatio: 20.1,
    dividendYield: 0.5,
    high52Week: 1890.40,
    low52Week: 1656.80,
  },
  {
    symbol: 'LT',
    name: 'Larsen & Toubro Ltd',
    price: 3456.80,
    change: 45.20,
    changePercent: 1.32,
    volume: 1234567,
    marketCap: '4.8L Cr',
    peRatio: 35.6,
    dividendYield: 1.0,
    high52Week: 3656.90,
    low52Week: 3123.40,
  },
  {
    symbol: 'AXISBANK',
    name: 'Axis Bank Ltd',
    price: 1123.45,
    change: -12.30,
    changePercent: -1.08,
    volume: 2345678,
    marketCap: '3.4L Cr',
    peRatio: 15.2,
    dividendYield: 0.7,
    high52Week: 1234.60,
    low52Week: 1023.50,
  },
  // Small Cap Stocks (for Hot Stocks section)
  {
    symbol: 'AARTIIND',
    name: 'Aarti Industries Ltd',
    price: 456.75,
    change: 12.50,
    changePercent: 2.82,
    volume: 1234567,
    marketCap: '4200 Cr',
    peRatio: 28.5,
    dividendYield: 0.8,
    high52Week: 489.30,
    low52Week: 345.20,
  },
  {
    symbol: 'ALKEM',
    name: 'Alkem Laboratories Ltd',
    price: 3456.80,
    change: 45.20,
    changePercent: 1.32,
    volume: 234567,
    marketCap: '4100 Cr',
    peRatio: 22.3,
    dividendYield: 0.5,
    high52Week: 3656.90,
    low52Week: 3123.40,
  },
  {
    symbol: 'APARINDS',
    name: 'Apar Industries Ltd',
    price: 1234.50,
    change: 28.40,
    changePercent: 2.35,
    volume: 345678,
    marketCap: '3800 Cr',
    peRatio: 18.9,
    dividendYield: 0.6,
    high52Week: 1345.80,
    low52Week: 1023.20,
  },
  {
    symbol: 'ASTRAZEN',
    name: 'AstraZeneca Pharma India Ltd',
    price: 5678.90,
    change: 78.50,
    changePercent: 1.40,
    volume: 45678,
    marketCap: '3200 Cr',
    peRatio: 45.2,
    dividendYield: 0.3,
    high52Week: 5890.40,
    low52Week: 5123.50,
  },
  {
    symbol: 'BALKRISIND',
    name: 'Balkrishna Industries Ltd',
    price: 2345.60,
    change: 35.20,
    changePercent: 1.52,
    volume: 567890,
    marketCap: '4800 Cr',
    peRatio: 25.6,
    dividendYield: 0.7,
    high52Week: 2456.80,
    low52Week: 2123.40,
  },
  {
    symbol: 'BALRAMCHIN',
    name: 'Balrampur Chini Mills Ltd',
    price: 345.20,
    change: 8.50,
    changePercent: 2.52,
    volume: 1234567,
    marketCap: '2800 Cr',
    peRatio: 12.5,
    dividendYield: 1.2,
    high52Week: 378.90,
    low52Week: 312.30,
  },
  {
    symbol: 'BATAINDIA',
    name: 'Bata India Ltd',
    price: 1456.30,
    change: 22.40,
    changePercent: 1.56,
    volume: 234567,
    marketCap: '3600 Cr',
    peRatio: 48.3,
    dividendYield: 1.5,
    high52Week: 1523.60,
    low52Week: 1234.50,
  },
  {
    symbol: 'BLUEDART',
    name: 'Blue Dart Express Ltd',
    price: 6789.50,
    change: 89.20,
    changePercent: 1.33,
    volume: 34567,
    marketCap: '2900 Cr',
    peRatio: 38.5,
    dividendYield: 0.4,
    high52Week: 7123.40,
    low52Week: 6234.60,
  },
  {
    symbol: 'CAMS',
    name: 'Computer Age Management Services Ltd',
    price: 2345.80,
    change: 45.60,
    changePercent: 1.98,
    volume: 456789,
    marketCap: '4200 Cr',
    peRatio: 35.2,
    dividendYield: 0.9,
    high52Week: 2456.90,
    low52Week: 2123.50,
  },
  {
    symbol: 'CENTURYPLY',
    name: 'Century Plyboards (India) Ltd',
    price: 567.30,
    change: 12.80,
    changePercent: 2.31,
    volume: 678901,
    marketCap: '3100 Cr',
    peRatio: 28.9,
    dividendYield: 0.5,
    high52Week: 589.40,
    low52Week: 512.60,
  },
  {
    symbol: 'DIXON',
    name: 'Dixon Technologies (India) Ltd',
    price: 4567.80,
    change: 78.40,
    changePercent: 1.75,
    volume: 234567,
    marketCap: '4800 Cr',
    peRatio: 65.3,
    dividendYield: 0.2,
    high52Week: 4789.50,
    low52Week: 4123.20,
  },
  {
    symbol: 'EICHERMOT',
    name: 'Eicher Motors Ltd',
    price: 3456.20,
    change: 56.30,
    changePercent: 1.66,
    volume: 345678,
    marketCap: '9500 Cr', // Mid cap, but good for testing
    peRatio: 22.5,
    dividendYield: 0.8,
    high52Week: 3656.80,
    low52Week: 3123.40,
  },
  {
    symbol: 'FINCABLES',
    name: 'Finolex Cables Ltd',
    price: 1234.50,
    change: 23.40,
    changePercent: 1.93,
    volume: 456789,
    marketCap: '3800 Cr',
    peRatio: 18.6,
    dividendYield: 1.1,
    high52Week: 1345.60,
    low52Week: 1123.20,
  },
  {
    symbol: 'GARFIBRES',
    name: 'Garware Technical Fibres Ltd',
    price: 2345.60,
    change: 34.20,
    changePercent: 1.48,
    volume: 234567,
    marketCap: '3200 Cr',
    peRatio: 25.3,
    dividendYield: 0.6,
    high52Week: 2456.80,
    low52Week: 2123.40,
  },
  {
    symbol: 'HAPPSTMNDS',
    name: 'Happiest Minds Technologies Ltd',
    price: 1234.50,
    change: 28.60,
    changePercent: 2.37,
    volume: 345678,
    marketCap: '4200 Cr',
    peRatio: 42.5,
    dividendYield: 0.3,
    high52Week: 1345.90,
    low52Week: 1123.50,
  },
  {
    symbol: 'IEX',
    name: 'Indian Energy Exchange Ltd',
    price: 145.60,
    change: 3.20,
    changePercent: 2.25,
    volume: 1234567,
    marketCap: '2800 Cr',
    peRatio: 35.8,
    dividendYield: 0.7,
    high52Week: 156.80,
    low52Week: 123.40,
  },
  {
    symbol: 'JINDALSAW',
    name: 'Jindal Saw Ltd',
    price: 456.30,
    change: 12.50,
    changePercent: 2.82,
    volume: 567890,
    marketCap: '3600 Cr',
    peRatio: 15.6,
    dividendYield: 0.8,
    high52Week: 489.50,
    low52Week: 412.30,
  },
  {
    symbol: 'KPRMILL',
    name: 'K.P.R. Mill Ltd',
    price: 2345.80,
    change: 45.20,
    changePercent: 1.97,
    volume: 234567,
    marketCap: '4100 Cr',
    peRatio: 22.4,
    dividendYield: 0.9,
    high52Week: 2456.90,
    low52Week: 2123.40,
  },
  {
    symbol: 'LATENTVIEW',
    name: 'LatentView Analytics Ltd',
    price: 345.60,
    change: 8.40,
    changePercent: 2.49,
    volume: 678901,
    marketCap: '2900 Cr',
    peRatio: 38.2,
    dividendYield: 0.4,
    high52Week: 367.80,
    low52Week: 312.50,
  },
  {
    symbol: 'MAHINDCIE',
    name: 'Mahindra CIE Automotive Ltd',
    price: 567.30,
    change: 12.80,
    changePercent: 2.31,
    volume: 456789,
    marketCap: '3800 Cr',
    peRatio: 28.5,
    dividendYield: 0.6,
    high52Week: 589.40,
    low52Week: 512.60,
  },
];

// @route   GET /api/stocks
// @desc    Get all stocks (with real-time data if available)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { realtime = 'false' } = req.query;
    
    if (realtime === 'true') {
      // Fetch real-time data for all stocks
      const symbols = mockStocks.map(s => s.symbol);
      const realTimeStocks = await getAllStocksRealTime(symbols);
      
      // Merge with mock data (fallback if real-time fails)
      const mergedStocks = mockStocks.map(mockStock => {
        const realTimeStock = realTimeStocks.find(rt => rt.symbol === mockStock.symbol);
        return realTimeStock ? { ...mockStock, ...realTimeStock, isRealTime: true } : mockStock;
      });
      
      return res.json({
        success: true,
        data: mergedStocks,
        realTime: true,
      });
    }
    
    // Return mock data (for backward compatibility)
    res.json({
      success: true,
      data: mockStocks,
      realTime: false,
    });
  } catch (error) {
    console.error('Stocks Route Error:', error);
    // Fallback to mock data on error
    res.json({
      success: true,
      data: mockStocks,
      realTime: false,
      error: 'Real-time data unavailable, showing cached data',
    });
  }
});

// @route   GET /api/stocks/:symbol
// @desc    Get stock by symbol (with real-time data)
// @access  Public
router.get('/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    const stock = mockStocks.find((s) => s.symbol === symbol);

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found',
      });
    }

    // Try to fetch real-time data
    try {
      const realTimeData = await fetchFinancialData(symbol);
      if (realTimeData) {
        return res.json({
          success: true,
          data: { ...stock, ...realTimeData, isRealTime: true },
        });
      }
    } catch (error) {
      console.error(`Real-time data fetch failed for ${symbol}:`, error.message);
    }

    // Fallback to mock data
    res.json({
      success: true,
      data: stock,
      isRealTime: false,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/stocks/search/:query
// @desc    Search stocks
// @access  Public
router.get('/search/:query', async (req, res) => {
  try {
    const query = req.params.query.toLowerCase();
    const results = mockStocks.filter(
      (stock) =>
        stock.symbol.toLowerCase().includes(query) ||
        stock.name.toLowerCase().includes(query)
    );

    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// Export mockStocks for use in other routes
module.exports = router;
module.exports.mockStocks = mockStocks;

