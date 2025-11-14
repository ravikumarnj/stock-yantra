import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { stocksAPI, analysisAPI, watchlistAPI } from '../services/api';
import Chart from '../components/Chart';

const StockDetails = ({ isAuthenticated }) => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const [stock, setStock] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [volumeHistory, setVolumeHistory] = useState([]);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStockData();
    fetchAnalysis();
    if (isAuthenticated) {
      checkWatchlist();
    }
  }, [symbol, isAuthenticated]);

  const fetchStockData = async () => {
    try {
      setIsLoading(true);
      const response = await stocksAPI.getBySymbol(symbol);
      const stockData = response.data?.data || response.data;
      setStock(stockData);
      
      // Generate mock price history
      const history = generateMockHistory(stockData?.price || 1500);
      setPriceHistory(history);
      setVolumeHistory(history.map(item => ({ date: item.date, value: item.volume || 0 })));
    } catch (error) {
      console.error('Error fetching stock:', error);
      // Mock data for development - Indian stocks
      const mockStock = {
        symbol: symbol,
        name: `${symbol} Ltd`,
        price: 1500.00,
        change: 25.00,
        changePercent: 1.69,
        volume: 1000000,
        marketCap: '2.5L Cr',
        peRatio: 28.5,
        dividendYield: 1.5,
        high52Week: 1800.00,
        low52Week: 1200.00,
      };
      setStock(mockStock);
      const history = generateMockHistory(mockStock.price);
      setPriceHistory(history);
      setVolumeHistory(history.map(item => ({ date: item.date, value: item.volume || 0 })));
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockHistory = (basePrice = 1500) => {
    const days = 30;
    const history = [];
    let currentPrice = basePrice;
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      currentPrice += (Math.random() - 0.5) * (basePrice * 0.02); // 2% variation
      history.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: Number(currentPrice.toFixed(2)),
        volume: Math.floor(Math.random() * 500000) + 500000,
      });
    }
    return history;
  };

  const fetchAnalysis = async () => {
    try {
      const response = await analysisAPI.getAnalysis(symbol);
      setAnalysis(response.data?.data || response.data);
    } catch (error) {
      console.error('Error fetching analysis:', error);
      // Mock analysis data
      setAnalysis({
        recommendation: 'Buy',
        targetPrice: 165.00,
        sentiment: 'Positive',
        summary: 'Strong fundamentals with positive growth outlook.',
      });
    }
  };

  const checkWatchlist = async () => {
    try {
      const response = await watchlistAPI.get();
      const watchlist = response.data?.data || response.data || [];
      setIsInWatchlist(watchlist.some(item => (item.symbol || item) === symbol));
    } catch (error) {
      console.error('Error checking watchlist:', error);
    }
  };

  const handleWatchlistToggle = async () => {
    if (!isAuthenticated) {
      alert('Please login to manage watchlist');
      navigate('/login');
      return;
    }

    try {
      if (isInWatchlist) {
        await watchlistAPI.remove(symbol);
        setIsInWatchlist(false);
      } else {
        await watchlistAPI.add(symbol);
        setIsInWatchlist(true);
      }
    } catch (error) {
      console.error('Error updating watchlist:', error);
      alert('Failed to update watchlist');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400">Loading stock details...</p>
        </div>
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Stock not found</h2>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const isPositive = stock.change >= 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{stock.symbol}</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">{stock.name}</p>
            </div>
            <button
              onClick={handleWatchlistToggle}
              className={`
                p-3 rounded-full transition-colors
                ${isInWatchlist 
                  ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/30' 
                  : 'text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 hover:text-yellow-500'
                }
              `}
              title={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Current Price</div>
              <div className="text-4xl font-bold text-gray-800 dark:text-white">
                ₹{typeof stock.price === 'number' ? stock.price.toFixed(2) : stock.price}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Change</div>
              <div className={`text-2xl font-bold ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {isPositive ? '+' : ''}{typeof stock.change === 'number' ? stock.change.toFixed(2) : stock.change}
                <span className="text-lg ml-2">
                  ({isPositive ? '+' : ''}{typeof stock.changePercent === 'number' ? stock.changePercent.toFixed(2) : stock.changePercent}%)
                </span>
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Volume</div>
              <div className="text-2xl font-bold text-gray-800 dark:text-white">
                {stock.volume ? stock.volume.toLocaleString() : 'N/A'}
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Price History (30 Days)</h2>
            <Chart data={priceHistory} type="line" dataKey="value" name="Price" color="#3b82f6" />
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Volume</h2>
            <Chart data={volumeHistory} type="bar" dataKey="value" name="Volume" color="#10b981" />
          </div>
        </div>

        {/* Fundamentals and Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Fundamentals</h2>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">Market Cap</span>
                <span className="font-semibold dark:text-white">{stock.marketCap || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">P/E Ratio</span>
                <span className="font-semibold dark:text-white">{stock.peRatio || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">Dividend Yield</span>
                <span className="font-semibold dark:text-white">{stock.dividendYield ? `${stock.dividendYield}%` : 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">52 Week High</span>
                <span className="font-semibold dark:text-white">₹{stock.high52Week || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">52 Week Low</span>
                <span className="font-semibold dark:text-white">₹{stock.low52Week || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">AI Analysis</h2>
            {analysis ? (
              <div className="space-y-4">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Recommendation: </span>
                  <span className={`font-bold text-lg ${
                    analysis.recommendation === 'Buy' ? 'text-green-600 dark:text-green-400' :
                    analysis.recommendation === 'Sell' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'
                  }`}>
                    {analysis.recommendation}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Target Price: </span>
                  <span className="font-semibold dark:text-white">₹{analysis.targetPrice || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Sentiment: </span>
                  <span className="font-semibold dark:text-white">{analysis.sentiment || 'N/A'}</span>
                </div>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-gray-700 dark:text-gray-300">{analysis.summary || 'Analysis data will be available in Phase 5.'}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">Analysis will be available in Phase 5.</p>
            )}
          </div>
        </div>

        {/* Technical Indicators */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mt-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Technical Indicators</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">RSI (14)</div>
              <div className={`text-xl font-bold ${
                (stock?.rsi || 52.5) > 70 ? 'text-red-600 dark:text-red-400' :
                (stock?.rsi || 52.5) < 30 ? 'text-green-600 dark:text-green-400' :
                'text-gray-800 dark:text-white'
              }`}>
                {stock?.rsi || 52.5}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {(stock?.rsi || 52.5) > 70 ? 'Overbought' : (stock?.rsi || 52.5) < 30 ? 'Oversold' : 'Neutral'}
              </div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">MACD</div>
              <div className={`text-xl font-bold ${
                (stock?.macd || 0.25) > 0 ? 'text-green-600 dark:text-green-400' :
                'text-red-600 dark:text-red-400'
              }`}>
                {(stock?.macd || 0.25) > 0 ? '↑' : '↓'} {Math.abs(stock?.macd || 0.25).toFixed(2)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {(stock?.macd || 0.25) > 0 ? 'Bullish' : 'Bearish'}
              </div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Bollinger</div>
              <div className="text-xl font-bold text-gray-800 dark:text-white">
                {stock?.bollinger || 'Upper'}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stock?.bollinger === 'Upper' ? 'Near Upper Band' : 'Near Lower Band'}
              </div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Support Level</div>
              <div className="text-lg font-bold text-gray-800 dark:text-white">
                ₹{stock?.support || (stock?.price * 0.95).toFixed(2)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Key Support
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetails;

