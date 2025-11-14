const express = require('express');
const router = express.Router();

// Mock news data - will be replaced with real news API in Phase 3

const mockNews = [
  {
    id: 1,
    title: 'Reliance Industries reports strong Q3 results',
    summary: 'Reliance Industries Ltd posted better-than-expected quarterly results with revenue growth of 12% YoY.',
    category: 'Company News',
    stockSymbol: 'RELIANCE',
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    source: 'Economic Times',
    sentiment: 'positive',
  },
  {
    id: 2,
    title: 'TCS announces major deal with global tech firm',
    summary: 'Tata Consultancy Services secures a $500 million deal with a leading technology company.',
    category: 'Company News',
    stockSymbol: 'TCS',
    publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    source: 'Business Standard',
    sentiment: 'positive',
  },
  {
    id: 3,
    title: 'Nifty 50 hits new all-time high',
    summary: 'Indian stock market indices surge to record highs amid positive global cues and strong domestic fundamentals.',
    category: 'Market News',
    stockSymbol: null,
    publishedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    source: 'Moneycontrol',
    sentiment: 'positive',
  },
  {
    id: 4,
    title: 'Banking sector shows strong growth momentum',
    summary: 'Major banks report healthy credit growth and improved asset quality in the current quarter.',
    category: 'Sector News',
    stockSymbol: null,
    publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    source: 'Livemint',
    sentiment: 'positive',
  },
  {
    id: 5,
    title: 'IT sector faces headwinds from global slowdown',
    summary: 'IT companies may see margin pressure due to reduced client spending and currency fluctuations.',
    category: 'Sector News',
    stockSymbol: null,
    publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    source: 'The Hindu BusinessLine',
    sentiment: 'negative',
  },
  {
    id: 6,
    title: 'HDFC Bank announces dividend payout',
    summary: 'HDFC Bank declares interim dividend of ₹19 per share for the current financial year.',
    category: 'Company News',
    stockSymbol: 'HDFCBANK',
    publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    source: 'ET Markets',
    sentiment: 'positive',
  },
  {
    id: 7,
    title: 'FIIs continue buying in Indian markets',
    summary: 'Foreign Institutional Investors remain net buyers for the third consecutive week.',
    category: 'Market News',
    stockSymbol: null,
    publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    source: 'CNBC TV18',
    sentiment: 'positive',
  },
  {
    id: 8,
    title: 'Infosys expands operations in Europe',
    summary: 'Infosys announces new delivery center in Germany to serve European clients better.',
    category: 'Company News',
    stockSymbol: 'INFY',
    publishedAt: new Date(Date.now() - 10 * 60 * 60 * 1000), // 10 hours ago
    source: 'Business Today',
    sentiment: 'positive',
  },
  {
    id: 9,
    title: 'TCS Q3 Results: Revenue up 15%, beats estimates',
    summary: 'Tata Consultancy Services reports strong Q3 FY2024 results with revenue growth of 15% YoY.',
    category: 'Results',
    stockSymbol: 'TCS',
    publishedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    source: 'Economic Times',
    sentiment: 'positive',
  },
  {
    id: 10,
    title: 'HDFC Bank Q3 Results: Net profit rises 18%',
    summary: 'HDFC Bank announces Q3 results with net profit of ₹12,000 Cr, up 18% YoY.',
    category: 'Results',
    stockSymbol: 'HDFCBANK',
    publishedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    source: 'Moneycontrol',
    sentiment: 'positive',
  },
  {
    id: 11,
    title: 'Reliance Industries Q3 Results: Jio revenue jumps 12%',
    summary: 'Reliance Industries Q3 results show strong performance across all segments.',
    category: 'Results',
    stockSymbol: 'RELIANCE',
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    source: 'Business Standard',
    sentiment: 'positive',
  },
  {
    id: 12,
    title: 'ICICI Bank to announce Q3 results tomorrow',
    summary: 'ICICI Bank scheduled to announce Q3 FY2024 results after market hours tomorrow.',
    category: 'Results',
    stockSymbol: 'ICICIBANK',
    publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    source: 'CNBC TV18',
    sentiment: 'neutral',
  },
];

// @route   GET /api/news
// @desc    Get all market news
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, symbol, limit = 20 } = req.query;
    
    let filteredNews = [...mockNews];
    
    // Filter by category
    if (category) {
      filteredNews = filteredNews.filter(news => news.category === category);
    }
    
    // Filter by stock symbol
    if (symbol) {
      filteredNews = filteredNews.filter(news => news.stockSymbol === symbol.toUpperCase());
    }
    
    // Sort by published date (newest first)
    filteredNews.sort((a, b) => b.publishedAt - a.publishedAt);
    
    // Limit results
    filteredNews = filteredNews.slice(0, parseInt(limit));
    
    res.json({
      success: true,
      data: filteredNews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/news/:id
// @desc    Get news by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const news = mockNews.find(n => n.id === parseInt(req.params.id));
    
    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'News not found',
      });
    }
    
    res.json({
      success: true,
      data: news,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

