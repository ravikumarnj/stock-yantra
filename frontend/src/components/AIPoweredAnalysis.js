import React, { useState, useEffect } from 'react';
import { analysisAPI } from '../services/api';

const AIPoweredAnalysis = ({ symbol }) => {
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAIAnalysis();
  }, [symbol]);

  const fetchAIAnalysis = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await analysisAPI.getAIAnalysis(symbol);
      setAnalysis(response.data?.data || response.data);
    } catch (err) {
      console.error('Error fetching AI analysis:', err);
      setError('Failed to load AI analysis. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400">Analyzing stock data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="text-center py-12">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={fetchAIAnalysis}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  const { newsAnalysis, financialHealth, futureStrengths, recommendation } = analysis;

  const getRecommendationColor = (rec) => {
    if (rec === 'BUY') return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30';
    if (rec === 'SELL') return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30';
    return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30';
  };

  const getSentimentColor = (sentiment) => {
    if (sentiment === 'positive') return 'text-green-600 dark:text-green-400';
    if (sentiment === 'negative') return 'text-red-600 dark:text-red-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'news', label: 'News Analysis' },
    { id: 'financial', label: 'Financial Health' },
    { id: 'strategy', label: 'Trading Strategy' },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
            <span className="mr-2">🤖</span>
            AI-Powered Analysis
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Based on 7-day news sentiment & financial health
          </p>
        </div>
        <div className={`px-4 py-2 rounded-lg font-bold text-lg ${getRecommendationColor(recommendation.recommendation)}`}>
          {recommendation.recommendation}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Recommendation Card */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                    Recommendation: {recommendation.recommendation}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Confidence: <span className="font-semibold">{recommendation.confidence}</span>
                  </p>
                  <div className="space-y-2">
                    {recommendation.reasoning.map((reason, idx) => (
                      <div key={idx} className="flex items-start">
                        <span className="text-green-500 mr-2">✓</span>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-3xl font-bold text-gray-800 dark:text-white">
                    {recommendation.compositeScore}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Composite Score</div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">News Sentiment</div>
                <div className={`text-lg font-bold ${getSentimentColor(newsAnalysis.overallSentiment)}`}>
                  {newsAnalysis.overallSentiment.toUpperCase()}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Score: {newsAnalysis.sentimentScore}
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Financial Health</div>
                <div className="text-lg font-bold text-gray-800 dark:text-white">
                  {financialHealth.rating}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Score: {financialHealth.score}
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Risk Level</div>
                <div className="text-lg font-bold text-gray-800 dark:text-white">
                  {recommendation.riskLevel}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  R:R {recommendation.riskRewardRatio}
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Time Horizon</div>
                <div className="text-lg font-bold text-gray-800 dark:text-white">
                  {recommendation.timeHorizon}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Swing Trading
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'news' && (
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 dark:text-white mb-3">7-Day News Sentiment Analysis</h3>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {newsAnalysis.positiveCount}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Positive</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                    {newsAnalysis.neutralCount}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Neutral</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {newsAnalysis.negativeCount}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Negative</div>
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Trend:</strong> {newsAnalysis.trend.replace('_', ' ').toUpperCase()}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Recent News Highlights</h3>
              <div className="space-y-2">
                {newsAnalysis.recentNews?.map((news, idx) => (
                  <div
                    key={idx}
                    className="flex items-start p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold mr-3 ${
                        news.sentiment === 'positive'
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                          : news.sentiment === 'negative'
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                          : 'bg-gray-100 dark:bg-gray-600 text-gray-800 dark:text-gray-300'
                      }`}
                    >
                      {news.sentiment}
                    </span>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800 dark:text-white">
                        {news.title}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {new Date(news.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'financial' && (
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Financial Health Score</h3>
              <div className="flex items-center mb-4">
                <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-4 mr-4">
                  <div
                    className={`h-4 rounded-full ${
                      financialHealth.score >= 60
                        ? 'bg-green-500'
                        : financialHealth.score >= 40
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(financialHealth.score, 100)}%` }}
                  ></div>
                </div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">
                  {financialHealth.score}/100
                </div>
              </div>
              <div className="text-lg font-semibold text-gray-800 dark:text-white">
                Rating: {financialHealth.rating}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Key Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(financialHealth.metrics).map(([key, value]) => (
                  <div
                    key={key}
                    className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
                  >
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-sm font-semibold text-gray-800 dark:text-white">
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {financialHealth.strengths.length > 0 && (
              <div>
                <h3 className="font-semibold text-green-600 dark:text-green-400 mb-2">Strengths</h3>
                <ul className="space-y-1">
                  {financialHealth.strengths.map((strength, idx) => (
                    <li key={idx} className="flex items-start text-sm text-gray-700 dark:text-gray-300">
                      <span className="text-green-500 mr-2">✓</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {financialHealth.weaknesses.length > 0 && (
              <div>
                <h3 className="font-semibold text-red-600 dark:text-red-400 mb-2">Weaknesses</h3>
                <ul className="space-y-1">
                  {financialHealth.weaknesses.map((weakness, idx) => (
                    <li key={idx} className="flex items-start text-sm text-gray-700 dark:text-gray-300">
                      <span className="text-red-500 mr-2">✗</span>
                      {weakness}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'strategy' && (
          <div className="space-y-6">
            {/* Entry Strategy */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-5">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
                📍 Entry Strategy
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Entry Price</div>
                  <div className="text-xl font-bold text-gray-800 dark:text-white">
                    ₹{recommendation.entryStrategy.entryPrice}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Entry Timing</div>
                  <div className="text-sm font-semibold text-gray-800 dark:text-white">
                    {recommendation.entryStrategy.entryTiming}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Position Type</div>
                  <div className="text-sm font-semibold text-gray-800 dark:text-white">
                    {recommendation.entryStrategy.type}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Position Size</div>
                  <div className="text-sm font-semibold text-gray-800 dark:text-white">
                    {recommendation.entryStrategy.quantity || recommendation.positionSize}
                  </div>
                </div>
              </div>
            </div>

            {/* Exit Strategy */}
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-5">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
                🎯 Exit Strategy & Targets
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Stop Loss</div>
                  <div className="text-lg font-bold text-red-600 dark:text-red-400">
                    ₹{recommendation.exitStrategy.stopLoss}
                  </div>
                </div>
                <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Target 1</div>
                  <div className="text-lg font-bold text-green-600 dark:text-green-400">
                    ₹{recommendation.exitStrategy.target1}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">+15%</div>
                </div>
                <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Target 2</div>
                  <div className="text-lg font-bold text-green-600 dark:text-green-400">
                    ₹{recommendation.exitStrategy.target2}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">+25%</div>
                </div>
                <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Target 3</div>
                  <div className="text-lg font-bold text-green-600 dark:text-green-400">
                    ₹{recommendation.exitStrategy.target3}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">+40%</div>
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-800 dark:text-white mb-2">
                  Exit Rules:
                </div>
                <ul className="space-y-1">
                  {recommendation.exitStrategy.exitRules.map((rule, idx) => (
                    <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start">
                      <span className="text-green-500 mr-2">•</span>
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Future Strengths */}
            {futureStrengths && futureStrengths.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3">
                  💪 Future Strengths & Opportunities
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {futureStrengths.map((strength, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 flex items-start"
                    >
                      <span className="text-blue-500 mr-2">→</span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{strength}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Risk Assessment */}
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-5">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3">
                ⚠️ Risk Assessment
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Risk Level</div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white">
                    {recommendation.riskLevel}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Risk:Reward</div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white">
                    {recommendation.riskRewardRatio}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Time Horizon</div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white">
                    {recommendation.timeHorizon}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIPoweredAnalysis;

