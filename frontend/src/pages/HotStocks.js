import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { hotStocksAPI } from '../services/api';
import StockCard from '../components/StockCard';

const HotStocks = ({ isAuthenticated }) => {
  const [hotStocks, setHotStocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [criteria, setCriteria] = useState(null);

  useEffect(() => {
    fetchHotStocks();
  }, []);

  const fetchHotStocks = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await hotStocksAPI.getAll();
      const data = response.data?.data || response.data;
      setHotStocks(data.hotStocks || []);
      setCriteria(data.criteria || null);
    } catch (err) {
      console.error('Error fetching hot stocks:', err);
      setError('Failed to load hot stocks. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30';
    if (score >= 70) return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30';
    return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Analyzing stocks...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <p className="text-red-600 dark:text-red-400">{error}</p>
            <button
              onClick={fetchHotStocks}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2 flex items-center">
                <span className="mr-3">🔥</span>
                Hot Stocks - Small Cap Focus
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Small Cap Stocks Only • Real-time Data • 45-50% Return Potential (3-7 months)
              </p>
              <p className="text-sm text-orange-600 dark:text-orange-400 mt-2 font-semibold">
                🎯 Based on: Big Money Activity • Position Build-ups • Great Results • Excellent Business Model
              </p>
            </div>
            <div className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-bold">
              USP
            </div>
          </div>

          {/* Criteria Info */}
          {criteria && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-lg p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                🎯 Selection Criteria - Small Cap Focus
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Min Score</div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white">
                    {criteria.minScore}+
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Target Return</div>
                  <div className="text-lg font-bold text-green-600 dark:text-green-400">
                    {criteria.targetReturn}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Time Horizon</div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white">
                    {criteria.timeHorizon}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Market Cap</div>
                  <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    Small Cap Only
                  </div>
                </div>
              </div>
              {criteria.factors && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                  <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Analysis Factors:
                  </div>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {criteria.factors.map((factor, idx) => (
                      <li key={idx} className="flex items-start text-sm text-gray-600 dark:text-gray-400">
                        <span className="text-green-500 mr-2">✓</span>
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Methodology */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
              📊 Analysis Methodology - Small Cap Focus
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-2 border-orange-200 dark:border-orange-800">
                <div className="font-bold text-orange-800 dark:text-orange-300 mb-2">💰 Big Money Activity (30%)</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  FII/DII buying, high delivery %, institutional accumulation
                </div>
              </div>
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                <div className="font-bold text-blue-800 dark:text-blue-300 mb-2">📈 Position Build-ups (20%)</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Increasing large orders, institutional holding growth
                </div>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200 dark:border-green-800">
                <div className="font-bold text-green-800 dark:text-green-300 mb-2">📊 Great Results (20%)</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  High earnings/revenue growth, improving margins
                </div>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border-2 border-purple-200 dark:border-purple-800">
                <div className="font-bold text-purple-800 dark:text-purple-300 mb-2">🏢 Excellent Business Model (20%)</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  High ROE/ROCE, low debt, strong margins
                </div>
              </div>
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-2 border-yellow-200 dark:border-yellow-800">
                <div className="font-bold text-yellow-800 dark:text-yellow-300 mb-2">📋 Good Order Book (15%)</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Strong buy/sell ratio, high delivery, large orders
                </div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="font-semibold text-gray-800 dark:text-white mb-2">🔍 Financial Strength (10%)</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Piotroski F-Score, valuation metrics
                </div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <div className="text-sm font-semibold text-red-800 dark:text-red-300">
                ⚠️ Note: Only Small Cap Stocks (Market Cap &lt; 5000 Cr) are analyzed. Blue chip stocks are excluded.
              </div>
            </div>
          </div>
        </div>

        {/* Hot Stocks List */}
        {hotStocks.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No hot stocks found matching our criteria
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Our algorithm is constantly analyzing stocks. Check back later!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {hotStocks.map((stock, index) => (
              <div
                key={stock.symbol}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full font-bold text-lg">
                      #{index + 1}
                    </div>
                    <div>
                      <Link
                        to={`/stocks/${stock.symbol}`}
                        className="text-2xl font-bold text-gray-800 dark:text-white hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        {stock.symbol}
                      </Link>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {stock.name}
                      </div>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-lg font-bold text-lg ${getScoreColor(stock.hotScore.compositeScore)}`}>
                    Score: {stock.hotScore.compositeScore}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                  {/* Expected Returns */}
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                      Expected Return
                    </div>
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                      {stock.expectedReturns.expectedReturn}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Target: ₹{stock.expectedReturns.targetPrice?.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {stock.expectedReturns.timeHorizon} • {stock.expectedReturns.confidence} Confidence
                    </div>
                  </div>

                  {/* Order Book / Accumulation */}
                  {stock.orderBookData && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                        Institutional Accumulation
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Buy/Sell Ratio</span>
                          <span className="font-semibold text-gray-800 dark:text-white">
                            {(stock.orderBookData.buyVolume / (stock.orderBookData.sellVolume || 1)).toFixed(2)}:1
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Delivery %</span>
                          <span className="font-semibold text-gray-800 dark:text-white">
                            {stock.orderBookData.deliveryPercentage?.toFixed(1)}%
                          </span>
                        </div>
                        {stock.orderBookData.fiiBuying > 0 && (
                          <div className="text-xs text-green-600 dark:text-green-400">
                            ✓ FII Buying
                          </div>
                        )}
                        {stock.orderBookData.diiBuying > 0 && (
                          <div className="text-xs text-green-600 dark:text-green-400">
                            ✓ DII Buying
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Score Breakdown */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                      Score Breakdown
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">💰 Big Money Activity</span>
                        <span className="font-semibold text-orange-600 dark:text-orange-400">
                          {stock.hotScore.normalizedScores.accumulation?.toFixed(0) || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">🏢 Business Model</span>
                        <span className="font-semibold text-purple-600 dark:text-purple-400">
                          {stock.hotScore.normalizedScores.businessModel?.toFixed(0) || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">📈 Great Results</span>
                        <span className="font-semibold text-green-600 dark:text-green-400">
                          {stock.hotScore.normalizedScores.results?.toFixed(0) || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">📋 Order Book</span>
                        <span className="font-semibold text-yellow-600 dark:text-yellow-400">
                          {stock.hotScore.normalizedScores.orderBook?.toFixed(0) || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">🔍 Financial Strength</span>
                        <span className="font-semibold text-gray-800 dark:text-white">
                          {stock.hotScore.normalizedScores.piotroski?.toFixed(0) || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Financial Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">ROE</div>
                    <div className="text-sm font-semibold text-gray-800 dark:text-white">
                      {stock.roe?.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">PEG Ratio</div>
                    <div className="text-sm font-semibold text-gray-800 dark:text-white">
                      {stock.pegRatio?.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Earnings Growth</div>
                    <div className="text-sm font-semibold text-gray-800 dark:text-white">
                      {stock.earningsGrowth?.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Inst. Holding</div>
                    <div className="text-sm font-semibold text-gray-800 dark:text-white">
                      {stock.institutionalHolding?.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Current Price</div>
                    <div className="text-sm font-semibold text-gray-800 dark:text-white">
                      ₹{stock.price?.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Link
                    to={`/stocks/${stock.symbol}`}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    View Full Analysis →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HotStocks;



