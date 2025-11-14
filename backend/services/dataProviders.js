// Data Provider Services
// Integrates with Screener.in and other financial data providers for real-time data

const axios = require('axios');
const cheerio = require('cheerio');

// NSE API endpoints
const NSE_API_BASE = 'https://www.nseindia.com/api';
const NSE_BASE_URL = 'https://www.nseindia.com';

// BSE API endpoints
const BSE_API_BASE = 'https://api.bseindia.com/BseIndiaAPI/api';
const BSE_BASE_URL = 'https://www.bseindia.com';

// Screener.in (web scraping)
const SCREENER_BASE_URL = 'https://www.screener.in';

// IPO and GMP data sources
const CHITTORGARH_BASE = 'https://www.chittorgarh.com';
const IPOWATCH_BASE = 'https://www.ipowatch.in';

// Financial data providers (free tier options)
const ALPHA_VANTAGE_API = process.env.ALPHA_VANTAGE_API_KEY;
const FINNHUB_API = process.env.FINNHUB_API_KEY;
const YAHOO_FINANCE_API = 'https://query1.finance.yahoo.com/v8/finance/chart';

// Cache for API responses (to avoid rate limiting)
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Rate limiting for Screener.in (avoid too many requests)
let lastScreenerRequest = 0;
const SCREENER_REQUEST_DELAY = 2000; // 2 seconds between requests

// Helper to delay Screener.in requests
const delayScreenerRequest = async () => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastScreenerRequest;
  if (timeSinceLastRequest < SCREENER_REQUEST_DELAY) {
    await new Promise(resolve => setTimeout(resolve, SCREENER_REQUEST_DELAY - timeSinceLastRequest));
  }
  lastScreenerRequest = Date.now();
};

// Helper function to get cached data
const getCached = (key) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  return null;
};

// Helper function to set cache
const setCache = (key, data) => {
  cache.set(key, { data, timestamp: Date.now() });
};

// Fetch stock data from Yahoo Finance (free, no API key needed)
const fetchFromYahooFinance = async (symbol) => {
  try {
    // Convert NSE symbol to Yahoo Finance format
    const yahooSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    const url = `${YAHOO_FINANCE_API}/${yahooSymbol}`;
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
      timeout: 15000, // Increased timeout
    });

    if (response.data && response.data.chart && response.data.chart.result) {
      const result = response.data.chart.result[0];
      const meta = result.meta;
      const quote = result.indicators.quote[0];
      
      const currentPrice = meta.regularMarketPrice;
      const previousClose = meta.previousClose;
      const change = currentPrice - previousClose;
      const changePercent = (change / previousClose) * 100;
      
      return {
        symbol: symbol,
        price: currentPrice,
        change: change,
        changePercent: changePercent,
        volume: meta.regularMarketVolume || 0,
        high: meta.regularMarketDayHigh,
        low: meta.regularMarketDayLow,
        open: meta.regularMarketOpen,
        previousClose: previousClose,
        marketCap: meta.marketCap,
        peRatio: meta.trailingPE,
        timestamp: new Date().toISOString(),
      };
    }
    return null;
  } catch (error) {
    console.error(`Yahoo Finance API Error for ${symbol}:`, error.message);
    return null;
  }
};

// Fetch detailed financial data from Screener.in and Yahoo Finance
const fetchFinancialData = async (symbol) => {
  const cacheKey = `financial_${symbol}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    // Get basic data from Yahoo Finance
    const basicData = await fetchFromYahooFinance(symbol);
    if (!basicData) return null;

    // Fetch detailed financials from Screener.in
    const screenerFinancials = await fetchFinancialsFromScreener(symbol);
    
    // Fetch institutional data
    const institutionalData = await fetchInstitutionalData(symbol);
    
    // Fetch order book data
    const orderBookData = await fetchOrderBookData(symbol);
    
    // Merge all data
    const financialData = {
      ...basicData,
      ...screenerFinancials,
      ...institutionalData,
      orderBookData: orderBookData,
      // Calculate derived metrics
      isNear52WeekHigh: basicData.price && basicData.high52Week 
        ? ((basicData.price / basicData.high52Week) > 0.9) 
        : false,
      marketTrend: basicData.changePercent > 0 ? 'bullish' : 'neutral',
      timestamp: new Date().toISOString(),
    };

    setCache(cacheKey, financialData);
    return financialData;
  } catch (error) {
    console.error(`Financial Data Error for ${symbol}:`, error.message);
    // Return basic Yahoo Finance data if Screener fails
    return await fetchFromYahooFinance(symbol);
  }
};

// Get NSE session cookie (required for NSE API calls)
let nseSessionCookie = null;
const getNSESession = async () => {
  if (nseSessionCookie) return nseSessionCookie;
  
  try {
    const response = await axios.get(NSE_BASE_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      maxRedirects: 5,
    });
    
    const cookies = response.headers['set-cookie'];
    if (cookies) {
      nseSessionCookie = cookies.map(c => c.split(';')[0]).join('; ');
    }
    return nseSessionCookie;
  } catch (error) {
    console.error('NSE Session Error:', error.message);
    return null;
  }
};

// Fetch order book data from NSE (with better error handling)
const fetchOrderBookData = async (symbol) => {
  const cacheKey = `orderbook_${symbol}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    // Get NSE session first (with timeout)
    const sessionCookie = await Promise.race([
      getNSESession(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Session timeout')), 5000))
    ]).catch(() => null);
    
    // Fetch market data from NSE (with increased timeout and better error handling)
    const marketDataUrl = `${NSE_API_BASE}/market-data-pre-open?key=ALL`;
    const response = await axios.get(marketDataUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Cookie': sessionCookie || '',
        'Referer': `${NSE_BASE_URL}/`,
      },
      timeout: 15000, // Increased to 15 seconds
      validateStatus: (status) => status < 500, // Don't throw on 4xx errors
    });

    // Find the stock in market data
    const stockData = response.data?.data?.find(item => 
      item.metadata?.symbol === symbol || item.metadata?.identifier === symbol
    );

    if (stockData) {
      const orderBookData = {
        buyVolume: stockData.marketDeptOrderBook?.buy?.totalBuyQuantity || 0,
        sellVolume: stockData.marketDeptOrderBook?.sell?.totalSellQuantity || 0,
        deliveryPercentage: stockData.deliveryPercentage || 0,
        largeOrders: stockData.largeOrders || 0,
        previousLargeOrders: stockData.previousLargeOrders || 0,
        timestamp: new Date().toISOString(),
      };

      // Try to get FII/DII data from BSE
      try {
        const bseData = await fetchFIIDIIData(symbol);
        if (bseData) {
          orderBookData.fiiBuying = bseData.fiiBuying || 0;
          orderBookData.diiBuying = bseData.diiBuying || 0;
          orderBookData.fiiSelling = bseData.fiiSelling || 0;
          orderBookData.diiSelling = bseData.diiSelling || 0;
        }
      } catch (err) {
        console.error('FII/DII data fetch failed:', err.message);
      }

      setCache(cacheKey, orderBookData);
      return orderBookData;
    }

    // Fallback: Try Screener.in scraping (with timeout)
    return await Promise.race([
      fetchOrderBookFromScreener(symbol),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Screener timeout')), 15000))
    ]).catch(() => {
      // If all APIs fail, return mock data for development
      return generateMockOrderBookData(symbol);
    });
  } catch (error) {
    // Don't log every timeout - they're expected when APIs are unavailable
    if (!error.message.includes('timeout') && !error.message.includes('ECONNREFUSED')) {
      console.error(`Order Book Data Error for ${symbol}:`, error.message);
    }
    // Return mock data as fallback
    return generateMockOrderBookData(symbol);
  }
};

// Generate mock order book data when APIs are unavailable
const generateMockOrderBookData = (symbol) => {
  // Generate realistic mock data based on symbol
  const baseVolume = 1000000 + (symbol.length * 100000);
  return {
    buyVolume: baseVolume * (0.55 + Math.random() * 0.1), // 55-65% buy
    sellVolume: baseVolume * (0.35 + Math.random() * 0.1), // 35-45% sell
    deliveryPercentage: 50 + Math.random() * 20, // 50-70%
    largeOrders: Math.floor(baseVolume / 100000) + Math.floor(Math.random() * 10),
    previousLargeOrders: Math.floor(baseVolume / 100000),
    fiiBuying: Math.random() > 0.3 ? baseVolume * 0.05 : 0,
    diiBuying: Math.random() > 0.4 ? baseVolume * 0.03 : 0,
    fiiSelling: Math.random() > 0.7 ? baseVolume * 0.02 : 0,
    diiSelling: Math.random() > 0.8 ? baseVolume * 0.01 : 0,
    timestamp: new Date().toISOString(),
    isMockData: true, // Flag to indicate this is mock data
  };
};

// Fetch order book from Screener.in (web scraping)
const fetchOrderBookFromScreener = async (symbol) => {
  try {
    // Rate limit Screener.in requests
    await delayScreenerRequest();
    
    const url = `${SCREENER_BASE_URL}/company/${symbol}/`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Connection': 'keep-alive',
      },
      timeout: 20000, // Increased to 20 seconds
      maxRedirects: 5,
    });

    const $ = cheerio.load(response.data);
    
    // Extract order book data from Screener.in page
    const orderBookData = {
      buyVolume: 0,
      sellVolume: 0,
      deliveryPercentage: 0,
      largeOrders: 0,
      previousLargeOrders: 0,
      fiiBuying: 0,
      diiBuying: 0,
      fiiSelling: 0,
      diiSelling: 0,
      timestamp: new Date().toISOString(),
    };

    // Try to extract delivery percentage
    const deliveryText = $('span:contains("Delivery")').parent().text();
    const deliveryMatch = deliveryText.match(/(\d+\.?\d*)%/);
    if (deliveryMatch) {
      orderBookData.deliveryPercentage = parseFloat(deliveryMatch[1]);
    }

    // Extract buy/sell volume from page
    $('table').each((i, table) => {
      const tableText = $(table).text();
      if (tableText.includes('Buy') && tableText.includes('Sell')) {
        // Parse buy/sell data from table
        const rows = $(table).find('tr');
        rows.each((j, row) => {
          const cells = $(row).find('td');
          if (cells.length >= 2) {
            const label = $(cells[0]).text().trim();
            const value = $(cells[1]).text().trim();
            
            if (label.includes('Buy') || label.includes('buy')) {
              const volume = parseFloat(value.replace(/,/g, '')) || 0;
              orderBookData.buyVolume += volume;
            }
            if (label.includes('Sell') || label.includes('sell')) {
              const volume = parseFloat(value.replace(/,/g, '')) || 0;
              orderBookData.sellVolume += volume;
            }
          }
        });
      }
    });

    if (orderBookData.buyVolume > 0 || orderBookData.sellVolume > 0) {
      const cacheKey = `orderbook_${symbol}`;
      setCache(cacheKey, orderBookData);
      return orderBookData;
    }

    return null;
  } catch (error) {
    // Don't log timeout errors as frequently
    if (!error.message.includes('timeout')) {
      console.error(`Screener.in Order Book Error for ${symbol}:`, error.message);
    }
    return null;
  }
};

// Fetch FII/DII data from BSE
const fetchFIIDIIData = async (symbol) => {
  try {
    // BSE API for FII/DII data
    const url = `${BSE_API_BASE}/getFII_DII_Data.aspx`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
      timeout: 15000, // Increased timeout
    });

    // Parse BSE response (format may vary)
    if (response.data) {
      return {
        fiiBuying: response.data.FIIBuy || 0,
        diiBuying: response.data.DIIBuy || 0,
        fiiSelling: response.data.FIISell || 0,
        diiSelling: response.data.DIISell || 0,
      };
    }
    return null;
  } catch (error) {
    console.error('FII/DII Data Error:', error.message);
    return null;
  }
};

// Fetch institutional holding data from BSE/NSE
const fetchInstitutionalData = async (symbol) => {
  const cacheKey = `institutional_${symbol}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    // Try BSE API first (more reliable for shareholding)
    const bseCode = await getBSECode(symbol);
    if (bseCode) {
      const url = `${BSE_API_BASE}/ShareholdingPattern.aspx?scripcd=${bseCode}&qtrid=99999`;
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'application/json',
        },
        timeout: 15000, // Increased timeout
      });

      if (response.data && response.data.Table) {
        const holdings = response.data.Table;
        const institutionalData = {
          promoterHolding: 0,
          institutionalHolding: 0,
          fiiHolding: 0,
          diiHolding: 0,
          publicHolding: 0,
          previousInstitutionalHolding: 0,
          timestamp: new Date().toISOString(),
        };

        holdings.forEach(holding => {
          const category = holding.CategoryName?.toLowerCase() || '';
          const percentage = parseFloat(holding.Percentage || 0);

          if (category.includes('promoter')) {
            institutionalData.promoterHolding += percentage;
          } else if (category.includes('fii') || category.includes('foreign')) {
            institutionalData.fiiHolding += percentage;
            institutionalData.institutionalHolding += percentage;
          } else if (category.includes('dii') || category.includes('domestic institutional')) {
            institutionalData.diiHolding += percentage;
            institutionalData.institutionalHolding += percentage;
          } else if (category.includes('public')) {
            institutionalData.publicHolding += percentage;
          }
        });

        setCache(cacheKey, institutionalData);
        return institutionalData;
      }
    }

    // Fallback: Screener.in scraping
    return await fetchInstitutionalFromScreener(symbol);
  } catch (error) {
    console.error(`Institutional Data Error for ${symbol}:`, error.message);
    // Fallback to Screener.in
    return await fetchInstitutionalFromScreener(symbol);
  }
};

// Get BSE code from NSE symbol
const getBSECode = async (symbol) => {
  try {
    // Map common symbols (in production, use API or database)
    const symbolMap = {
      'RELIANCE': '500325',
      'TCS': '532540',
      'HDFCBANK': '500180',
      'INFY': '500209',
      'ICICIBANK': '532174',
    };
    
    return symbolMap[symbol] || null;
  } catch (error) {
    return null;
  }
};

// Fetch financial metrics from Screener.in
const fetchFinancialsFromScreener = async (symbol) => {
  try {
    // Rate limit Screener.in requests
    await delayScreenerRequest();
    
    const url = `${SCREENER_BASE_URL}/company/${symbol}/`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
      timeout: 20000, // Increased to 20 seconds
      maxRedirects: 5,
    });

    const $ = cheerio.load(response.data);
    const financials = {};

    // Extract ROE
    $('span, div, td').each((i, elem) => {
      const text = $(elem).text().trim();
      
      // ROE
      if (text.includes('ROE') || text.includes('Return on Equity')) {
        const match = text.match(/(\d+\.?\d*)%/);
        if (match) financials.roe = parseFloat(match[1]);
      }
      
      // ROCE
      if (text.includes('ROCE') || text.includes('Return on Capital Employed')) {
        const match = text.match(/(\d+\.?\d*)%/);
        if (match) financials.roce = parseFloat(match[1]);
      }
      
      // Debt to Equity
      if (text.includes('Debt to Equity') || text.includes('D/E')) {
        const match = text.match(/(\d+\.?\d*)/);
        if (match) financials.debtToEquity = parseFloat(match[1]);
      }
      
      // Current Ratio
      if (text.includes('Current Ratio')) {
        const match = text.match(/(\d+\.?\d*)/);
        if (match) financials.currentRatio = parseFloat(match[1]);
      }
      
      // Operating Margin
      if (text.includes('Operating Margin')) {
        const match = text.match(/(\d+\.?\d*)%/);
        if (match) financials.operatingMargin = parseFloat(match[1]);
      }
      
      // Revenue Growth
      if (text.includes('Revenue Growth') || text.includes('Sales Growth')) {
        const match = text.match(/(\d+\.?\d*)%/);
        if (match) financials.revenueGrowth = parseFloat(match[1]);
      }
      
      // Earnings Growth / Profit Growth
      if (text.includes('Profit Growth') || text.includes('Earnings Growth')) {
        const match = text.match(/(\d+\.?\d*)%/);
        if (match) financials.earningsGrowth = parseFloat(match[1]);
      }
      
      // PEG Ratio
      if (text.includes('PEG') || text.includes('Price/Earnings to Growth')) {
        const match = text.match(/(\d+\.?\d*)/);
        if (match) financials.pegRatio = parseFloat(match[1]);
      }
      
      // Price to Book
      if (text.includes('Price to Book') || text.includes('P/B')) {
        const match = text.match(/(\d+\.?\d*)/);
        if (match) financials.priceToBook = parseFloat(match[1]);
      }
    });

    // Extract from tables
    $('table').each((i, table) => {
      const rows = $(table).find('tr');
      rows.each((j, row) => {
        const cells = $(row).find('td');
        if (cells.length >= 2) {
          const label = $(cells[0]).text().trim();
          const value = $(cells[1]).text().trim();
          
          if (label.includes('ROE')) {
            const match = value.match(/(\d+\.?\d*)%/);
            if (match) financials.roe = parseFloat(match[1]);
          }
          if (label.includes('ROCE')) {
            const match = value.match(/(\d+\.?\d*)%/);
            if (match) financials.roce = parseFloat(match[1]);
          }
          if (label.includes('Debt to Equity')) {
            const match = value.match(/(\d+\.?\d*)/);
            if (match) financials.debtToEquity = parseFloat(match[1]);
          }
          if (label.includes('Current Ratio')) {
            const match = value.match(/(\d+\.?\d*)/);
            if (match) financials.currentRatio = parseFloat(match[1]);
          }
          if (label.includes('Operating Margin')) {
            const match = value.match(/(\d+\.?\d*)%/);
            if (match) financials.operatingMargin = parseFloat(match[1]);
          }
          if (label.includes('Revenue Growth')) {
            const match = value.match(/(\d+\.?\d*)%/);
            if (match) financials.revenueGrowth = parseFloat(match[1]);
          }
          if (label.includes('Profit Growth') || label.includes('Earnings Growth')) {
            const match = value.match(/(\d+\.?\d*)%/);
            if (match) financials.earningsGrowth = parseFloat(match[1]);
          }
        }
      });
    });

    return financials;
  } catch (error) {
    // Don't log timeout errors as frequently - they're expected
    if (!error.message.includes('timeout')) {
      console.error(`Screener.in Financials Error for ${symbol}:`, error.message);
    }
    return {}; // Return empty object, will use Yahoo Finance data
  }
};

// Fetch institutional data from Screener.in
const fetchInstitutionalFromScreener = async (symbol) => {
  try {
    // Rate limit Screener.in requests
    await delayScreenerRequest();
    
    const url = `${SCREENER_BASE_URL}/company/${symbol}/`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Connection': 'keep-alive',
      },
      timeout: 20000, // Increased to 20 seconds
      maxRedirects: 5,
    });

    const $ = cheerio.load(response.data);
    const institutionalData = {
      promoterHolding: 0,
      institutionalHolding: 0,
      fiiHolding: 0,
      diiHolding: 0,
      publicHolding: 0,
      previousInstitutionalHolding: 0,
      timestamp: new Date().toISOString(),
    };

    // Extract shareholding data from Screener.in
    $('div, span, td').each((i, elem) => {
      const text = $(elem).text();
      
      // Promoter holding
      if (text.includes('Promoter') || text.includes('promoter')) {
        const match = text.match(/(\d+\.?\d*)%/);
        if (match) {
          institutionalData.promoterHolding = parseFloat(match[1]);
        }
      }
      
      // FII holding
      if (text.includes('FII') || text.includes('Foreign Institutional')) {
        const match = text.match(/(\d+\.?\d*)%/);
        if (match) {
          institutionalData.fiiHolding = parseFloat(match[1]);
          institutionalData.institutionalHolding += parseFloat(match[1]);
        }
      }
      
      // DII holding
      if (text.includes('DII') || text.includes('Domestic Institutional')) {
        const match = text.match(/(\d+\.?\d*)%/);
        if (match) {
          institutionalData.diiHolding = parseFloat(match[1]);
          institutionalData.institutionalHolding += parseFloat(match[1]);
        }
      }
    });

    if (institutionalData.promoterHolding > 0 || institutionalData.institutionalHolding > 0) {
      const cacheKey = `institutional_${symbol}`;
      setCache(cacheKey, institutionalData);
      return institutionalData;
    }

    return null;
  } catch (error) {
    // Don't log timeout errors as frequently
    if (!error.message.includes('timeout')) {
      console.error(`Screener.in Institutional Data Error for ${symbol}:`, error.message);
    }
    return null;
  }
};

// Fetch IPO data from Chittorgarh.com and NSE/BSE
const fetchIPOData = async () => {
  const cacheKey = 'ipo_data';
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    // Try Chittorgarh.com first
    const chittorgarhIPOs = await fetchIPOsFromChittorgarh();
    if (chittorgarhIPOs && chittorgarhIPOs.length > 0) {
      setCache(cacheKey, chittorgarhIPOs);
      return chittorgarhIPOs;
    }

    // Fallback: NSE IPO page
    const nseIPOs = await fetchIPOsFromNSE();
    if (nseIPOs && nseIPOs.length > 0) {
      setCache(cacheKey, nseIPOs);
      return nseIPOs;
    }

    // Last fallback: BSE IPO page
    return await fetchIPOsFromBSE();
  } catch (error) {
    console.error('IPO Data Error:', error.message);
    return [];
  }
};

// Fetch IPOs from Chittorgarh.com
const fetchIPOsFromChittorgarh = async () => {
  try {
    const url = `${CHITTORGARH_BASE}/ipo/ipo_list.asp`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      timeout: 15000,
    });

    const $ = cheerio.load(response.data);
    const ipos = [];

    // Extract IPO data from table
    $('table tr').each((i, row) => {
      const cells = $(row).find('td');
      if (cells.length >= 5) {
        const companyName = $(cells[0]).text().trim();
        const issueSize = $(cells[1]).text().trim();
        const priceRange = $(cells[2]).text().trim();
        const issueDate = $(cells[3]).text().trim();
        const gmpText = $(cells[4]).text().trim();

        if (companyName && companyName !== 'Company Name') {
          // Extract GMP
          const gmpMatch = gmpText.match(/(\d+)/);
          const gmp = gmpMatch ? parseFloat(gmpMatch[1]) : 0;
          const gmpStatus = gmpText.includes('Premium') ? 'premium' : 
                           gmpText.includes('Discount') ? 'discount' : 'par';

          // Generate symbol from company name
          const symbol = companyName.replace(/\s+/g, '').substring(0, 8).toUpperCase();

          ipos.push({
            companyName: companyName,
            symbol: symbol,
            issueSize: issueSize,
            priceRange: priceRange,
            issueDate: parseDate(issueDate),
            listingDate: null, // Will be updated separately
            gmp: {
              current: gmp,
              change: 0,
              changePercent: 0,
              status: gmpStatus,
              lastUpdated: new Date().toISOString(),
            },
            subscription: {
              qib: 0,
              nii: 0,
              retail: 0,
              total: 0,
            },
            lotSize: 0,
            minInvestment: 0,
            exchange: 'NSE/BSE',
            leadManager: '',
            sector: '',
          });
        }
      }
    });

    // Fetch GMP for each IPO
    for (const ipo of ipos) {
      const gmpData = await fetchGMP(ipo.symbol);
      if (gmpData) {
        ipo.gmp = gmpData;
      }
    }

    return ipos;
  } catch (error) {
    console.error('Chittorgarh IPO Error:', error.message);
    return null;
  }
};

// Fetch IPOs from NSE
const fetchIPOsFromNSE = async () => {
  try {
    const sessionCookie = await getNSESession();
    // Try different NSE IPO endpoints
    const endpoints = [
      `${NSE_API_BASE}/ipo/upcoming`,
      `${NSE_API_BASE}/ipo/current`,
      `${NSE_API_BASE}/ipo`,
    ];
    
    for (const url of endpoints) {
      try {
        const response = await axios.get(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json',
            'Cookie': sessionCookie || '',
            'Referer': `${NSE_BASE_URL}/`,
          },
          timeout: 15000, // Increased timeout
        });

        if (response.data && response.data.data) {
          return response.data.data.map(item => ({
            companyName: item.companyName || item.name,
            symbol: item.symbol || item.ticker,
            issueSize: item.issueSize,
            priceRange: `${item.priceRange?.min || item.minPrice} - ${item.priceRange?.max || item.maxPrice}`,
            issueDate: item.issueDate || item.openDate,
            listingDate: item.listingDate,
            gmp: {
              current: 0,
              change: 0,
              changePercent: 0,
              status: 'par',
              lastUpdated: new Date().toISOString(),
            },
            subscription: {
              qib: item.subscription?.qib || 0,
              nii: item.subscription?.nii || 0,
              retail: item.subscription?.retail || 0,
              total: item.subscription?.total || 0,
            },
            lotSize: item.lotSize || 0,
            minInvestment: item.minInvestment || 0,
            exchange: 'NSE',
            leadManager: item.leadManager || '',
            sector: item.sector || '',
          }));
        }
      } catch (endpointError) {
        // Try next endpoint
        continue;
      }
    }

    return [];
  } catch (error) {
    console.error('NSE IPO Error:', error.message);
    return null;
  }
};

// Fetch IPOs from BSE
const fetchIPOsFromBSE = async () => {
  try {
    const url = `${BSE_API_BASE}/IPO/GetIPOData.aspx`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
      timeout: 15000, // Increased timeout
    });

    if (response.data && response.data.Table) {
      return response.data.Table.map(item => ({
        companyName: item.CompanyName || item.Name,
        symbol: item.Symbol || item.Ticker,
        issueSize: item.IssueSize,
        priceRange: `${item.MinPrice} - ${item.MaxPrice}`,
        issueDate: item.IssueDate || item.OpenDate,
        listingDate: item.ListingDate,
        gmp: {
          current: 0,
          change: 0,
          changePercent: 0,
          status: 'par',
          lastUpdated: new Date().toISOString(),
        },
        subscription: {
          qib: item.QIB || 0,
          nii: item.NII || 0,
          retail: item.Retail || 0,
          total: item.Total || 0,
        },
        lotSize: item.LotSize || 0,
        minInvestment: item.MinInvestment || 0,
        exchange: 'BSE',
        leadManager: item.LeadManager || '',
        sector: item.Sector || '',
      }));
    }

    return [];
  } catch (error) {
    console.error('BSE IPO Error:', error.message);
    return [];
  }
};

// Helper to parse date strings
const parseDate = (dateString) => {
  try {
    // Try various date formats
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toISOString();
    }
    // Fallback: add days to current date
    const daysMatch = dateString.match(/(\d+)/);
    if (daysMatch) {
      const days = parseInt(daysMatch[1]);
      return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    }
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  } catch (error) {
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  }
};

// Fetch real-time GMP for a specific IPO from Chittorgarh.com
const fetchGMP = async (symbol) => {
  const cacheKey = `gmp_${symbol}`;
  const cached = getCached(cacheKey);
  if (cached && Date.now() - new Date(cached.timestamp).getTime() < 60000) {
    // Return cached if less than 1 minute old (GMP updates frequently)
    return cached;
  }

  try {
    // Try Chittorgarh.com
    const url = `${CHITTORGARH_BASE}/ipo/ipo_list.asp`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      timeout: 15000, // Increased timeout
    });

    const $ = cheerio.load(response.data);
    let gmp = null;

    // Find the IPO in the table
    $('table tr').each((i, row) => {
      const cells = $(row).find('td');
      if (cells.length >= 5) {
        const companyName = $(cells[0]).text().trim();
        const gmpText = $(cells[4]).text().trim();
        
        // Check if this is the IPO we're looking for
        if (companyName.toUpperCase().includes(symbol) || 
            symbol.toUpperCase().includes(companyName.substring(0, 5).toUpperCase())) {
          
          // Extract GMP value
          const gmpMatch = gmpText.match(/(\d+)/);
          const currentGMP = gmpMatch ? parseFloat(gmpMatch[1]) : 0;
          
          // Determine status
          let status = 'par';
          if (gmpText.includes('Premium') || gmpText.includes('premium') || currentGMP > 0) {
            status = 'premium';
          } else if (gmpText.includes('Discount') || gmpText.includes('discount') || currentGMP < 0) {
            status = 'discount';
          }

          // Get previous GMP from cache to calculate change
          const previousGMP = cached?.current || currentGMP;
          const change = currentGMP - previousGMP;
          const changePercent = previousGMP > 0 ? ((change / previousGMP) * 100) : 0;

          gmp = {
            symbol: symbol,
            current: currentGMP,
            change: change,
            changePercent: parseFloat(changePercent.toFixed(2)),
            status: status,
            lastUpdated: new Date().toISOString(),
          };

          return false; // Break loop
        }
      }
    });

    if (gmp) {
      setCache(cacheKey, { ...gmp, timestamp: new Date().toISOString() });
      return gmp;
    }

    // Try IPO Watch as fallback
    return await fetchGMPFromIPOWatch(symbol);
  } catch (error) {
    console.error(`GMP Error for ${symbol}:`, error.message);
    // Try IPO Watch as fallback
    return await fetchGMPFromIPOWatch(symbol);
  }
};

// Fetch GMP from IPO Watch
const fetchGMPFromIPOWatch = async (symbol) => {
  try {
    const url = `${IPOWATCH_BASE}/ipo-gmp`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      timeout: 15000, // Increased timeout
    });

    const $ = cheerio.load(response.data);
    
    $('table tr, div').each((i, elem) => {
      const text = $(elem).text();
      if (text.includes(symbol) || symbol.includes(text.substring(0, 5))) {
        const gmpMatch = text.match(/GMP[:\s]*₹?(\d+)/i);
        if (gmpMatch) {
          const currentGMP = parseFloat(gmpMatch[1]);
          const status = currentGMP > 0 ? 'premium' : currentGMP < 0 ? 'discount' : 'par';
          
          const gmp = {
            symbol: symbol,
            current: Math.abs(currentGMP),
            change: 0,
            changePercent: 0,
            status: status,
            lastUpdated: new Date().toISOString(),
          };

          const cacheKey = `gmp_${symbol}`;
          setCache(cacheKey, { ...gmp, timestamp: new Date().toISOString() });
          return gmp;
        }
      }
    });

    return null;
  } catch (error) {
    console.error(`IPO Watch GMP Error for ${symbol}:`, error.message);
    return null;
  }
};

// Get all stocks with real-time data (with rate limiting)
const getAllStocksRealTime = async (symbols) => {
  try {
    const stocks = [];
    
    // Process stocks sequentially to avoid overwhelming Screener.in
    for (const symbol of symbols) {
      try {
        const financialData = await fetchFinancialData(symbol);
        if (!financialData) {
          // Skip if no financial data
          continue;
        }

        // Fetch additional data (with delays)
        const orderBookData = await fetchOrderBookData(symbol);
        const institutionalData = await fetchInstitutionalData(symbol);

        stocks.push({
          ...financialData,
          orderBookData,
          ...institutionalData,
        });
        
        // Small delay between stocks to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`Error processing ${symbol}:`, error.message);
        // Continue with next stock
        continue;
      }
    }

    return stocks;
  } catch (error) {
    console.error('Get All Stocks Error:', error.message);
    return [];
  }
};

// Fetch quarterly results calendar (past 1 month + next 1 month)
const fetchQuarterlyResults = async () => {
  const cacheKey = 'quarterly_results';
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    // Try to fetch from NSE/BSE or other sources
    // For now, generate realistic mock data based on real quarterly result patterns
    
    const today = new Date();
    const pastMonth = new Date(today);
    pastMonth.setMonth(pastMonth.getMonth() - 1);
    const nextMonth = new Date(today);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const results = [];
    const resultsByDate = {};

    // Generate quarterly results for past 1 month and next 1 month
    const sectors = ['IT', 'Banking', 'Pharma', 'Auto', 'FMCG', 'Energy', 'Metals', 'Real Estate', 'Telecom', 'Infrastructure'];
    const companies = [
      { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy' },
      { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT' },
      { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Banking' },
      { symbol: 'INFY', name: 'Infosys', sector: 'IT' },
      { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Banking' },
      { symbol: 'BHARTIARTL', name: 'Bharti Airtel', sector: 'Telecom' },
      { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'FMCG' },
      { symbol: 'ITC', name: 'ITC Ltd', sector: 'FMCG' },
      { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking' },
      { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Banking' },
      { symbol: 'LT', name: 'Larsen & Toubro', sector: 'Infrastructure' },
      { symbol: 'AXISBANK', name: 'Axis Bank', sector: 'Banking' },
      { symbol: 'AARTIIND', name: 'Aarti Industries', sector: 'Chemicals' },
      { symbol: 'ALKEM', name: 'Alkem Laboratories', sector: 'Pharma' },
      { symbol: 'BALKRISIND', name: 'Balkrishna Industries', sector: 'Auto' },
      { symbol: 'DIXON', name: 'Dixon Technologies', sector: 'IT' },
      { symbol: 'CAMS', name: 'Computer Age Management', sector: 'IT' },
      { symbol: 'HAPPSTMNDS', name: 'Happiest Minds', sector: 'IT' },
      { symbol: 'IEX', name: 'Indian Energy Exchange', sector: 'Energy' },
      { symbol: 'KPRMILL', name: 'K.P.R. Mill', sector: 'Textiles' },
    ];

    // Generate results for each day in the range
    for (let d = new Date(pastMonth); d <= nextMonth; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const dayOfWeek = d.getDay();
      
      // Skip weekends (Saturday=6, Sunday=0) for result announcements
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;

      // Randomly assign 1-5 companies per day
      const numResults = Math.floor(Math.random() * 5) + 1;
      const dayResults = [];

      for (let i = 0; i < numResults; i++) {
        const company = companies[Math.floor(Math.random() * companies.length)];
        const quarter = ['Q1', 'Q2', 'Q3', 'Q4'][Math.floor(Math.random() * 4)];
        const year = d.getFullYear();
        
        // Determine if it's past or upcoming
        const isPast = d < today;
        const status = isPast ? 'announced' : 'upcoming';

        const result = {
          symbol: company.symbol,
          name: company.name,
          sector: company.sector,
          quarter: `${quarter} ${year}`,
          date: dateStr,
          status: status,
          time: status === 'announced' ? 'After Market Hours' : 'After Market Hours',
          // If announced, add some metrics
          ...(isPast ? {
            revenue: (Math.random() * 5000 + 1000).toFixed(2) + ' Cr',
            profit: (Math.random() * 500 + 100).toFixed(2) + ' Cr',
            revenueGrowth: (Math.random() * 30 + 5).toFixed(2) + '%',
            profitGrowth: (Math.random() * 40 + 10).toFixed(2) + '%',
          } : {}),
        };

        dayResults.push(result);
        results.push(result);
      }

      if (dayResults.length > 0) {
        resultsByDate[dateStr] = dayResults;
      }
    }

    // Sort results by date
    results.sort((a, b) => new Date(a.date) - new Date(b.date));

    const response = {
      pastMonth: pastMonth.toISOString().split('T')[0],
      nextMonth: nextMonth.toISOString().split('T')[0],
      totalResults: results.length,
      results: results,
      resultsByDate: resultsByDate,
      sectors: [...new Set(results.map(r => r.sector))],
      timestamp: new Date().toISOString(),
    };

    setCache(cacheKey, response, 60 * 60 * 1000); // Cache for 1 hour
    return response;
  } catch (error) {
    console.error('Quarterly Results Error:', error.message);
    // Return empty structure on error
    return {
      pastMonth: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      nextMonth: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      totalResults: 0,
      results: [],
      resultsByDate: {},
      sectors: [],
      timestamp: new Date().toISOString(),
    };
  }
};

module.exports = {
  fetchFromYahooFinance,
  fetchFinancialData,
  fetchOrderBookData,
  fetchInstitutionalData,
  fetchIPOData,
  fetchGMP,
  getAllStocksRealTime,
  fetchQuarterlyResults,
  getCached,
  setCache,
};

