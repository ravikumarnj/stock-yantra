// AI-Powered Stock Analysis Service
// Analyzes news sentiment, financial health, and provides trading recommendations

// Mock news data generator (will be replaced with real API in production)
const generateNewsData = (symbol, days = 7) => {
  const newsItems = [];
  const sentiments = ['positive', 'negative', 'neutral'];
  const newsTypes = [
    'earnings', 'announcement', 'partnership', 'expansion', 
    'regulatory', 'market', 'analyst', 'product'
  ];
  
  const now = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    const sentiment = sentiments[Math.floor(Math.random() * sentiments.length)];
    const newsType = newsTypes[Math.floor(Math.random() * newsTypes.length)];
    
    newsItems.push({
      date: date.toISOString(),
      title: `${symbol} ${newsType} news - Day ${i + 1}`,
      sentiment: sentiment,
      relevance: Math.random() * 0.5 + 0.5, // 0.5 to 1.0
      impact: Math.random() * 0.4 + 0.3, // 0.3 to 0.7
    });
  }
  
  return newsItems;
};

// Analyze news sentiment over 7 days
const analyzeNewsSentiment = (newsData) => {
  if (!newsData || newsData.length === 0) {
    return {
      overallSentiment: 'neutral',
      sentimentScore: 0,
      positiveCount: 0,
      negativeCount: 0,
      neutralCount: 0,
      trend: 'stable',
    };
  }
  
  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;
  let totalScore = 0;
  
  newsData.forEach(news => {
    const weight = news.relevance * news.impact;
    if (news.sentiment === 'positive') {
      positiveCount++;
      totalScore += weight;
    } else if (news.sentiment === 'negative') {
      negativeCount++;
      totalScore -= weight;
    } else {
      neutralCount++;
    }
  });
  
  const sentimentScore = totalScore / newsData.length;
  let overallSentiment = 'neutral';
  let trend = 'stable';
  
  if (sentimentScore > 0.3) {
    overallSentiment = 'positive';
    trend = sentimentScore > 0.6 ? 'strongly_bullish' : 'bullish';
  } else if (sentimentScore < -0.3) {
    overallSentiment = 'negative';
    trend = sentimentScore < -0.6 ? 'strongly_bearish' : 'bearish';
  }
  
  return {
    overallSentiment,
    sentimentScore: parseFloat(sentimentScore.toFixed(2)),
    positiveCount,
    negativeCount,
    neutralCount,
    trend,
    newsCount: newsData.length,
  };
};

// Evaluate financial health
const evaluateFinancialHealth = (stock) => {
  const health = {
    score: 0,
    rating: 'Average',
    strengths: [],
    weaknesses: [],
    metrics: {},
  };
  
  // P/E Ratio Analysis
  const peRatio = stock.peRatio || 0;
  if (peRatio > 0 && peRatio < 20) {
    health.score += 20;
    health.strengths.push('Reasonable P/E ratio indicates good valuation');
    health.metrics.peRating = 'Good';
  } else if (peRatio >= 20 && peRatio < 30) {
    health.score += 10;
    health.metrics.peRating = 'Moderate';
  } else if (peRatio >= 30) {
    health.score -= 10;
    health.weaknesses.push('High P/E ratio suggests overvaluation');
    health.metrics.peRating = 'High';
  }
  
  // Dividend Yield Analysis
  const dividendYield = stock.dividendYield || 0;
  if (dividendYield > 1) {
    health.score += 15;
    health.strengths.push('Good dividend yield provides income');
    health.metrics.dividendRating = 'Good';
  } else if (dividendYield > 0.5) {
    health.score += 5;
    health.metrics.dividendRating = 'Moderate';
  } else {
    health.metrics.dividendRating = 'Low';
  }
  
  // Price Performance (52-week range)
  if (stock.high52Week && stock.low52Week && stock.price) {
    const pricePosition = (stock.price - stock.low52Week) / (stock.high52Week - stock.low52Week);
    if (pricePosition < 0.3) {
      health.score += 15;
      health.strengths.push('Trading near 52-week low - potential value opportunity');
      health.metrics.pricePosition = 'Near Low';
    } else if (pricePosition > 0.7) {
      health.score -= 10;
      health.weaknesses.push('Trading near 52-week high - limited upside');
      health.metrics.pricePosition = 'Near High';
    } else {
      health.metrics.pricePosition = 'Mid Range';
    }
  }
  
  // Market Cap Analysis (for small cap focus)
  const marketCap = stock.marketCap || '';
  if (marketCap.includes('Cr') && !marketCap.includes('L')) {
    health.score += 20;
    health.strengths.push('Small cap stock with high growth potential');
    health.metrics.marketCapRating = 'Small Cap - High Growth Potential';
  } else {
    health.metrics.marketCapRating = 'Large/Mid Cap';
  }
  
  // Volume Analysis
  const volume = stock.volume || 0;
  if (volume > 1000000) {
    health.score += 10;
    health.strengths.push('Good liquidity with high trading volume');
    health.metrics.volumeRating = 'High';
  } else {
    health.metrics.volumeRating = 'Moderate';
  }
  
  // Overall Rating
  if (health.score >= 60) {
    health.rating = 'Strong';
  } else if (health.score >= 40) {
    health.rating = 'Good';
  } else if (health.score >= 20) {
    health.rating = 'Average';
  } else {
    health.rating = 'Weak';
  }
  
  return health;
};

// Identify future strengths
const identifyFutureStrengths = (stock, newsSentiment, financialHealth) => {
  const strengths = [];
  
  // News-based strengths
  if (newsSentiment.overallSentiment === 'positive') {
    strengths.push('Positive news sentiment indicates growing market confidence');
  }
  
  if (newsSentiment.trend === 'bullish' || newsSentiment.trend === 'strongly_bullish') {
    strengths.push('Bullish trend in recent news suggests upward momentum');
  }
  
  // Financial-based strengths
  if (financialHealth.metrics.peRating === 'Good') {
    strengths.push('Attractive valuation provides room for price appreciation');
  }
  
  if (financialHealth.metrics.pricePosition === 'Near Low') {
    strengths.push('Near 52-week low presents buying opportunity');
  }
  
  if (financialHealth.metrics.marketCapRating.includes('Small Cap')) {
    strengths.push('Small cap positioning offers higher growth potential');
  }
  
  // Market-based strengths
  if (stock.changePercent > 0) {
    strengths.push('Current positive momentum indicates market interest');
  }
  
  if (stock.volume > 1000000) {
    strengths.push('High liquidity ensures easy entry and exit');
  }
  
  return strengths;
};

// Generate trading recommendation
const generateRecommendation = (stock, newsSentiment, financialHealth, futureStrengths) => {
  let recommendation = 'HOLD';
  let confidence = 'Medium';
  let reasoning = [];
  
  // Calculate composite score
  const sentimentScore = newsSentiment.sentimentScore * 30; // 30% weight
  const healthScore = financialHealth.score * 0.7; // 70% weight
  const compositeScore = sentimentScore + healthScore;
  
  // Entry and Exit Planning
  const currentPrice = stock.price || 0;
  const entryPrice = currentPrice * (1 - (Math.abs(stock.changePercent || 0) / 100) * 0.1);
  const stopLoss = entryPrice * 0.92; // 8% stop loss
  const target1 = entryPrice * 1.15; // 15% target
  const target2 = entryPrice * 1.25; // 25% target (swing trading)
  const target3 = entryPrice * 1.40; // 40% target (aggressive)
  
  // Recommendation Logic
  if (compositeScore > 50 && newsSentiment.overallSentiment !== 'negative') {
    if (financialHealth.rating === 'Strong' || financialHealth.rating === 'Good') {
      recommendation = 'BUY';
      confidence = compositeScore > 70 ? 'High' : 'Medium';
      reasoning.push('Strong financial health combined with positive sentiment');
      reasoning.push('Small cap positioning offers swing trading opportunity');
    } else if (newsSentiment.trend === 'strongly_bullish') {
      recommendation = 'BUY';
      confidence = 'Medium';
      reasoning.push('Strong bullish sentiment despite moderate financials');
    }
  } else if (compositeScore < 20 || newsSentiment.overallSentiment === 'negative') {
    recommendation = 'SELL';
    confidence = compositeScore < 0 ? 'High' : 'Medium';
    reasoning.push('Negative sentiment and weak financial indicators');
  } else {
    recommendation = 'HOLD';
    reasoning.push('Mixed signals - wait for clearer trend');
  }
  
  // Entry Strategy
  const entryStrategy = {
    type: recommendation === 'BUY' ? 'Swing Long' : recommendation === 'SELL' ? 'Avoid/Exit' : 'Wait',
    entryPrice: parseFloat(entryPrice.toFixed(2)),
    entryTiming: recommendation === 'BUY' ? 'On any dip below current price' : 'Not recommended',
    quantity: recommendation === 'BUY' ? 'Start with 30-40% position' : 'N/A',
  };
  
  // Exit Strategy
  const exitStrategy = {
    stopLoss: parseFloat(stopLoss.toFixed(2)),
    target1: parseFloat(target1.toFixed(2)),
    target2: parseFloat(target2.toFixed(2)),
    target3: parseFloat(target3.toFixed(2)),
    trailingStop: parseFloat((entryPrice * 1.08).toFixed(2)), // 8% above entry
    timeHorizon: '2-4 weeks (Swing Trading)',
    exitRules: [
      'Book 50% profits at Target 1 (15% gain)',
      'Book 30% profits at Target 2 (25% gain)',
      'Hold remaining 20% for Target 3 (40% gain)',
      'Stop loss at 8% below entry price',
      'Use trailing stop after Target 1 is hit',
    ],
  };
  
  // Risk Assessment
  const riskLevel = compositeScore > 60 ? 'Low-Medium' : compositeScore > 30 ? 'Medium' : 'High';
  const riskRewardRatio = recommendation === 'BUY' 
    ? `${((target1 - entryPrice) / (entryPrice - stopLoss)).toFixed(2)}:1`
    : 'N/A';
  
  return {
    recommendation,
    confidence,
    compositeScore: parseFloat(compositeScore.toFixed(2)),
    reasoning,
    entryStrategy,
    exitStrategy,
    riskLevel,
    riskRewardRatio,
    timeHorizon: '2-4 weeks',
    positionSize: recommendation === 'BUY' ? '30-40% of swing trading capital' : '0%',
  };
};

// Main AI Analysis Function
const performAIAnalysis = async (stock) => {
  try {
    // Step 1: Fetch 7 days of news data
    const newsData = generateNewsData(stock.symbol, 7);
    
    // Step 2: Analyze news sentiment
    const newsSentiment = analyzeNewsSentiment(newsData);
    
    // Step 3: Evaluate financial health
    const financialHealth = evaluateFinancialHealth(stock);
    
    // Step 4: Identify future strengths
    const futureStrengths = identifyFutureStrengths(stock, newsSentiment, financialHealth);
    
    // Step 5: Generate recommendation
    const recommendation = generateRecommendation(
      stock,
      newsSentiment,
      financialHealth,
      futureStrengths
    );
    
    return {
      success: true,
      analysis: {
        stock: {
          symbol: stock.symbol,
          name: stock.name,
          currentPrice: stock.price,
        },
        newsAnalysis: {
          ...newsSentiment,
          recentNews: newsData.slice(0, 5), // Top 5 recent news
        },
        financialHealth,
        futureStrengths,
        recommendation,
        generatedAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    console.error('AI Analysis Error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

module.exports = {
  performAIAnalysis,
  analyzeNewsSentiment,
  evaluateFinancialHealth,
  generateRecommendation,
};

