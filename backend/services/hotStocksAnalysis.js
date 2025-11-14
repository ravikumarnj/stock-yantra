// Hot Stocks Analysis Service
// Uses proven financial formulas to identify stocks with 45-50% return potential over 3-7 months
// Focuses on stocks with institutional accumulation and strong fundamentals

// Financial formulas and scoring system
const calculatePEGRatio = (peRatio, earningsGrowth) => {
  if (!peRatio || !earningsGrowth || earningsGrowth <= 0) return null;
  return peRatio / earningsGrowth;
};

const calculatePiotroskiScore = (stock) => {
  let score = 0;
  
  // Profitability (4 points)
  if (stock.roce > 0) score += 1; // Positive ROE
  if (stock.roce > stock.previousROCE) score += 1; // Improving ROE
  if (stock.operatingMargin > 0) score += 1; // Positive operating margin
  if (stock.operatingMargin > stock.previousOperatingMargin) score += 1; // Improving margin
  
  // Leverage (2 points)
  if (stock.debtToEquity < stock.previousDebtToEquity) score += 1; // Decreasing debt
  if (stock.currentRatio > 1) score += 1; // Good liquidity
  
  // Operating Efficiency (2 points)
  if (stock.assetTurnover > stock.previousAssetTurnover) score += 1; // Improving efficiency
  if (stock.revenueGrowth > 0) score += 1; // Revenue growth
  
  // Quality (2 points)
  if (stock.qualityScore > 7) score += 1; // High quality
  if (stock.institutionalHolding > 10) score += 1; // Institutional interest
  
  return score;
};

const calculateMagicFormulaScore = (stock) => {
  // Greenblatt's Magic Formula: High ROE + Low P/E
  const roe = stock.roe || stock.roce || 0;
  const peRatio = stock.peRatio || 100;
  
  // Higher ROE is better, lower P/E is better
  const roeScore = Math.min(roe / 30, 1) * 50; // Normalize to 50 points
  const peScore = Math.max(0, (30 - peRatio) / 30) * 50; // Lower P/E = higher score
  
  return roeScore + peScore;
};

const calculateCANSLIMScore = (stock) => {
  let score = 0;
  
  // C - Current earnings: 25% growth
  if (stock.earningsGrowth >= 25) score += 20;
  else if (stock.earningsGrowth >= 15) score += 10;
  
  // A - Annual earnings: 3-year growth
  if (stock.threeYearGrowth >= 25) score += 20;
  else if (stock.threeYearGrowth >= 15) score += 10;
  
  // N - New products/management/highs
  if (stock.isNear52WeekHigh) score += 15;
  if (stock.hasNewProduct) score += 10;
  
  // S - Supply and demand: Low float
  if (stock.promoterHolding > 50) score += 10;
  
  // L - Leader: Top in sector
  if (stock.sectorRank <= 3) score += 15;
  
  // I - Institutional sponsorship
  if (stock.institutionalHolding > 20) score += 10;
  
  // M - Market direction
  if (stock.marketTrend === 'bullish') score += 10;
  
  return score;
};

// Calculate accumulation score (Big Money Activity & Position Build-ups)
const calculateAccumulationScore = (stock) => {
  let score = 0;
  
  // Order book indicators (Big Money Activity)
  if (stock.orderBookData) {
    // High buy volume vs sell volume (Strong buying pressure)
    const buySellRatio = stock.orderBookData.buyVolume / (stock.orderBookData.sellVolume || 1);
    if (buySellRatio > 2.0) score += 35; // Very strong buying
    else if (buySellRatio > 1.5) score += 25; // Strong buying
    else if (buySellRatio > 1.2) score += 15; // Moderate buying
    
    // Large order blocks (Position build-ups - institutional)
    const largeOrderChange = stock.orderBookData.largeOrders - (stock.orderBookData.previousLargeOrders || 0);
    if (largeOrderChange > 10) score += 30; // Significant position build-up
    else if (largeOrderChange > 5) score += 20;
    else if (largeOrderChange > 0) score += 10;
    
    // Delivery percentage (high = institutional buying - Big Money)
    if (stock.orderBookData.deliveryPercentage > 70) score += 30; // Very high delivery
    else if (stock.orderBookData.deliveryPercentage > 60) score += 25;
    else if (stock.orderBookData.deliveryPercentage > 50) score += 15;
    
    // FII/DII buying (Big Money Activity)
    if (stock.orderBookData.fiiBuying > stock.orderBookData.fiiSelling) {
      const fiiNet = stock.orderBookData.fiiBuying - stock.orderBookData.fiiSelling;
      if (fiiNet > stock.volume * 0.1) score += 25; // Significant FII buying
      else if (fiiNet > 0) score += 15;
    }
    
    if (stock.orderBookData.diiBuying > stock.orderBookData.diiSelling) {
      const diiNet = stock.orderBookData.diiBuying - stock.orderBookData.diiSelling;
      if (diiNet > stock.volume * 0.08) score += 20; // Significant DII buying
      else if (diiNet > 0) score += 10;
    }
  }
  
  // Position build-ups (Silent accumulation)
  if (stock.institutionalHolding && stock.previousInstitutionalHolding) {
    const instChange = stock.institutionalHolding - stock.previousInstitutionalHolding;
    if (instChange > 2) score += 25; // Significant increase
    else if (instChange > 1) score += 15;
    else if (instChange > 0) score += 10;
  }
  
  // Good promoter holding (stability)
  if (stock.promoterHolding) {
    if (stock.promoterHolding > 50 && stock.promoterHolding < 75) {
      score += 10; // Good promoter holding
    }
  }
  
  return Math.min(score, 100);
};

// Calculate business model score (Excellent Business Model)
const calculateBusinessModelScore = (stock) => {
  let score = 0;
  
  // High ROE/ROCE indicates excellent business model
  if (stock.roe && stock.roe > 25) score += 30;
  else if (stock.roe && stock.roe > 20) score += 20;
  else if (stock.roe && stock.roe > 15) score += 10;
  
  if (stock.roce && stock.roce > 25) score += 25;
  else if (stock.roce && stock.roce > 20) score += 15;
  else if (stock.roce && stock.roce > 15) score += 10;
  
  // High operating margin = good business model
  if (stock.operatingMargin && stock.operatingMargin > 20) score += 20;
  else if (stock.operatingMargin && stock.operatingMargin > 15) score += 15;
  else if (stock.operatingMargin && stock.operatingMargin > 10) score += 10;
  
  // Low debt = sustainable business
  if (stock.debtToEquity && stock.debtToEquity < 0.5) score += 15;
  else if (stock.debtToEquity && stock.debtToEquity < 1.0) score += 10;
  
  // Good current ratio = strong financials
  if (stock.currentRatio && stock.currentRatio > 2.0) score += 10;
  else if (stock.currentRatio && stock.currentRatio > 1.5) score += 5;
  
  return Math.min(score, 100);
};

// Calculate results score (Great Results)
const calculateResultsScore = (stock) => {
  let score = 0;
  
  // Earnings growth (Great Results)
  if (stock.earningsGrowth && stock.earningsGrowth > 40) score += 30;
  else if (stock.earningsGrowth && stock.earningsGrowth > 30) score += 25;
  else if (stock.earningsGrowth && stock.earningsGrowth > 20) score += 20;
  else if (stock.earningsGrowth && stock.earningsGrowth > 15) score += 15;
  
  // Revenue growth
  if (stock.revenueGrowth && stock.revenueGrowth > 30) score += 25;
  else if (stock.revenueGrowth && stock.revenueGrowth > 20) score += 20;
  else if (stock.revenueGrowth && stock.revenueGrowth > 15) score += 15;
  
  // Improving margins (Great Results)
  if (stock.operatingMargin && stock.previousOperatingMargin) {
    const marginImprovement = stock.operatingMargin - stock.previousOperatingMargin;
    if (marginImprovement > 3) score += 20;
    else if (marginImprovement > 1) score += 10;
  }
  
  // Improving ROCE
  if (stock.roce && stock.previousROCE) {
    const roceImprovement = stock.roce - stock.previousROCE;
    if (roceImprovement > 3) score += 15;
    else if (roceImprovement > 1) score += 10;
  }
  
  return Math.min(score, 100);
};

// Calculate composite score for hot stocks (Small Cap Focus)
const calculateHotStockScore = (stock) => {
  const scores = {
    piotroski: calculatePiotroskiScore(stock),
    magicFormula: calculateMagicFormulaScore(stock),
    canslim: calculateCANSLIMScore(stock),
    accumulation: calculateAccumulationScore(stock), // Big Money Activity
    businessModel: calculateBusinessModelScore(stock), // Excellent Business Model
    results: calculateResultsScore(stock), // Great Results
    orderBook: calculateOrderBookScore(stock), // Good Order Book
    peg: stock.pegRatio || calculatePEGRatio(stock.peRatio, stock.earningsGrowth),
  };
  
  // Weighted composite score (focused on small cap factors)
  const weights = {
    accumulation: 0.30,   // 30% - Big Money Activity & Position Build-ups (MOST IMPORTANT)
    businessModel: 0.20,   // 20% - Excellent Business Model
    results: 0.20,        // 20% - Great Results
    orderBook: 0.15,      // 15% - Good Order Book
    piotroski: 0.10,      // 10% - Financial strength
    peg: 0.05,            // 5% - Valuation
  };
  
  // Normalize scores to 0-100
  const normalizedPiotroski = (scores.piotroski / 9) * 100;
  const normalizedAccumulation = scores.accumulation;
  const normalizedBusinessModel = scores.businessModel;
  const normalizedResults = scores.results;
  const normalizedOrderBook = scores.orderBook;
  
  // PEG score (lower is better, so invert)
  let pegScore = 50; // Default
  if (scores.peg !== null && scores.peg > 0) {
    if (scores.peg < 1) pegScore = 100; // Excellent
    else if (scores.peg < 1.5) pegScore = 80; // Good
    else if (scores.peg < 2) pegScore = 60; // Fair
    else pegScore = 40; // Poor
  }
  
  const compositeScore = 
    (normalizedAccumulation * weights.accumulation) +
    (normalizedBusinessModel * weights.businessModel) +
    (normalizedResults * weights.results) +
    (normalizedOrderBook * weights.orderBook) +
    (normalizedPiotroski * weights.piotroski) +
    (pegScore * weights.peg);
  
  return {
    compositeScore: Math.round(compositeScore),
    breakdown: scores,
    normalizedScores: {
      accumulation: normalizedAccumulation,
      businessModel: normalizedBusinessModel,
      results: normalizedResults,
      orderBook: normalizedOrderBook,
      piotroski: normalizedPiotroski,
      peg: pegScore,
    },
  };
};

// Calculate order book quality score (Good Order Book)
const calculateOrderBookScore = (stock) => {
  let score = 0;
  
  if (!stock.orderBookData) return 0;
  
  // High delivery percentage = good order book
  if (stock.orderBookData.deliveryPercentage > 70) score += 30;
  else if (stock.orderBookData.deliveryPercentage > 60) score += 25;
  else if (stock.orderBookData.deliveryPercentage > 50) score += 15;
  
  // Strong buy/sell ratio
  const buySellRatio = stock.orderBookData.buyVolume / (stock.orderBookData.sellVolume || 1);
  if (buySellRatio > 2.0) score += 30;
  else if (buySellRatio > 1.5) score += 25;
  else if (buySellRatio > 1.2) score += 15;
  
  // Large orders (institutional interest)
  if (stock.orderBookData.largeOrders > 50) score += 20;
  else if (stock.orderBookData.largeOrders > 20) score += 15;
  else if (stock.orderBookData.largeOrders > 10) score += 10;
  
  // FII/DII activity
  if (stock.orderBookData.fiiBuying > 0 || stock.orderBookData.diiBuying > 0) {
    score += 20;
  }
  
  return Math.min(score, 100);
};

// Note: Order book data is now fetched from real APIs (NSE/BSE/Screener.in)
// No need for mock generation - data comes from dataProviders service

// Check if stock is small cap (market cap < 5000 Cr typically)
const isSmallCap = (stock) => {
  const marketCap = stock.marketCap || '';
  // Small cap: Less than 5000 Cr (5L Cr = 500,000 Cr is large cap)
  // Check if market cap string contains 'Cr' and is less than 5000
  if (marketCap.includes('Cr')) {
    const value = parseFloat(marketCap.replace(/[^0-9.]/g, ''));
    // If it's in Lakhs (L), it's definitely large cap
    if (marketCap.includes('L')) {
      return false; // Large cap
    }
    // If value is less than 5000 Cr, it's small cap
    return value < 5000;
  }
  // If market cap is in numbers (from API), check directly
  if (typeof stock.marketCap === 'number') {
    return stock.marketCap < 500000000000; // Less than 50,000 Cr (5000 Cr = small cap)
  }
  // Default: assume small cap if we can't determine (for filtering)
  return true;
};

// Enhance stock data with real-time financial metrics
const enhanceStockData = (stock) => {
  // Use real data from stock object (already fetched from APIs)
  return {
    ...stock,
    // These should already be in stock object from dataProviders
    // If not, they'll be undefined and won't affect scoring
  };
};

// Calculate expected returns (3-7 months)
const calculateExpectedReturns = (stock, hotScore) => {
  // Base return calculation
  const baseReturn = 30; // Base 30% for good stocks
  
  // Adjust based on scores
  const scoreMultiplier = hotScore.compositeScore / 100;
  const adjustedReturn = baseReturn * (0.8 + scoreMultiplier * 0.4); // 30% to 50%
  
  // Add bonus for accumulation
  const accumulationBonus = (hotScore.normalizedScores.accumulation / 100) * 10; // Up to 10% bonus
  
  // Add bonus for growth
  const growthBonus = Math.min((stock.earningsGrowth || 0) / 50, 1) * 5; // Up to 5% bonus
  
  const totalReturn = adjustedReturn + accumulationBonus + growthBonus;
  
  // Target: 45-50% for top picks
  const targetReturn = Math.min(Math.max(totalReturn, 35), 55);
  
  return {
    expectedReturn: Math.round(targetReturn),
    targetPrice: stock.price * (1 + targetReturn / 100),
    timeHorizon: '3-7 months',
    confidence: hotScore.compositeScore >= 75 ? 'High' : hotScore.compositeScore >= 60 ? 'Medium' : 'Low',
  };
};

// Main function to identify hot stocks (SMALL CAP ONLY)
const identifyHotStocks = (allStocks) => {
  // Filter SMALL CAP stocks only (exclude blue chip/large cap)
  const smallCapStocks = allStocks.filter(stock => isSmallCap(stock));
  
  if (smallCapStocks.length === 0) {
    console.log('No small cap stocks found. Using all stocks with small cap preference.');
    // If no small caps found, use all but prioritize smaller market caps
  }
  
  // Enhance stocks with real-time financial data (already enhanced from dataProviders)
  const stocksToAnalyze = smallCapStocks.length > 0 ? smallCapStocks : allStocks;
  const enhancedStocks = stocksToAnalyze.map(enhanceStockData);
  
  // Calculate hot stock scores
  const scoredStocks = enhancedStocks.map(stock => {
    const hotScore = calculateHotStockScore(stock);
    const expectedReturns = calculateExpectedReturns(stock, hotScore);
    
    return {
      ...stock,
      hotScore,
      expectedReturns,
      isHotStock: hotScore.compositeScore >= 60, // Lower threshold for small caps (60 instead of 65)
      isSmallCap: isSmallCap(stock),
    };
  });
  
  // Filter and sort hot stocks (prioritize small caps)
  const hotStocks = scoredStocks
    .filter(stock => {
      // Must be small cap AND meet score threshold
      return stock.isSmallCap && stock.isHotStock;
    })
    .sort((a, b) => {
      // Sort by: 1) Small cap status, 2) Composite score
      if (a.isSmallCap !== b.isSmallCap) {
        return b.isSmallCap - a.isSmallCap; // Small caps first
      }
      return b.hotScore.compositeScore - a.hotScore.compositeScore;
    })
    .slice(0, 20); // Top 20 small cap hot stocks
  
  return {
    hotStocks,
    totalAnalyzed: allStocks.length,
    smallCapAnalyzed: smallCapStocks.length,
    hotStocksCount: hotStocks.length,
    criteria: {
      minScore: 60,
      targetReturn: '45-50%',
      timeHorizon: '3-7 months',
      focus: 'Small Cap Stocks Only - Big Money Activity, Position Build-ups, Great Results, Excellent Business Model',
      factors: [
        'Big Money Activity (FII/DII buying, high delivery %)',
        'Position Build-ups (increasing large orders, institutional accumulation)',
        'Good Order Book (strong buy/sell ratio, high delivery)',
        'Great Results (high earnings/revenue growth, improving margins)',
        'Excellent Business Model (high ROE/ROCE, low debt, good margins)',
      ],
    },
  };
};

module.exports = {
  identifyHotStocks,
  calculateHotStockScore,
  calculatePiotroskiScore,
  calculateMagicFormulaScore,
  calculateCANSLIMScore,
  calculateAccumulationScore,
  enhanceStockData,
  calculateExpectedReturns,
  calculateBusinessModelScore,
  calculateResultsScore,
  calculateOrderBookScore,
  isSmallCap,
};

