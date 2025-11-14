import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { stocksAPI, watchlistAPI, marketAPI, newsAPI } from '../services/api';
import StockList from '../components/StockList';
import SearchBar from '../components/SearchBar';
import MarketIndices from '../components/MarketIndices';
import TopGainersLosers from '../components/TopGainersLosers';
import NewsCard from '../components/NewsCard';

const Home = ({ isAuthenticated }) => {
  const [stocks, setStocks] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [indices, setIndices] = useState(null);
  const [gainersLosers, setGainersLosers] = useState({ gainers: [], losers: [] });
  const [news, setNews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStocks();
    fetchMarketData();
    fetchNews();
    if (isAuthenticated) {
      fetchWatchlist();
    }
  }, [isAuthenticated]);

  const fetchStocks = async () => {
    try {
      setIsLoading(true);
      const response = await stocksAPI.getAll();
      setStocks(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching stocks:', error);
      // Mock data for development - Indian stocks
      setStocks([
        {
          symbol: 'RELIANCE',
          name: 'Reliance Industries Ltd',
          price: 2456.75,
          change: 32.50,
          changePercent: 1.34,
          volume: 8523456,
        },
        {
          symbol: 'TCS',
          name: 'Tata Consultancy Services Ltd',
          price: 3845.20,
          change: -45.30,
          changePercent: -1.16,
          volume: 1234567,
        },
        {
          symbol: 'HDFCBANK',
          name: 'HDFC Bank Ltd',
          price: 1689.45,
          change: 12.75,
          changePercent: 0.76,
          volume: 2345678,
        },
        {
          symbol: 'INFY',
          name: 'Infosys Ltd',
          price: 1523.60,
          change: 28.40,
          changePercent: 1.90,
          volume: 3456789,
        },
        {
          symbol: 'ICICIBANK',
          name: 'ICICI Bank Ltd',
          price: 1023.85,
          change: -8.25,
          changePercent: -0.80,
          volume: 4567890,
        },
        {
          symbol: 'BHARTIARTL',
          name: 'Bharti Airtel Ltd',
          price: 1234.50,
          change: 18.90,
          changePercent: 1.55,
          volume: 5678901,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWatchlist = async () => {
    try {
      const response = await watchlistAPI.get();
      setWatchlist(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    }
  };

  const fetchMarketData = async () => {
    try {
      const [indicesRes, gainersLosersRes] = await Promise.all([
        marketAPI.getIndices(),
        marketAPI.getGainersLosers(),
      ]);
      setIndices(indicesRes.data?.data || indicesRes.data);
      setGainersLosers(gainersLosersRes.data?.data || gainersLosersRes.data || { gainers: [], losers: [] });
    } catch (error) {
      console.error('Error fetching market data:', error);
    }
  };

  const fetchNews = async () => {
    try {
      const response = await newsAPI.getAll({ limit: 6 });
      setNews(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };

  const handleAddToWatchlist = async (symbol) => {
    if (!isAuthenticated) {
      alert('Please login to add stocks to watchlist');
      return;
    }
    try {
      await watchlistAPI.add(symbol);
      fetchWatchlist();
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      alert('Failed to add to watchlist');
    }
  };

  const handleRemoveFromWatchlist = async (symbol) => {
    try {
      await watchlistAPI.remove(symbol);
      fetchWatchlist();
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      alert('Failed to remove from watchlist');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Welcome to Stock Yantra</h1>
          <p className="text-xl mb-8">AI-Powered Indian Stock Market Analysis Platform</p>
          <div className="max-w-2xl">
            <SearchBar placeholder="Search for stocks, companies..." />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Market Indices */}
        {indices && (
          <div className="mb-8">
            <MarketIndices indices={indices} />
          </div>
        )}

        {/* Top Gainers & Losers */}
        {(gainersLosers.gainers.length > 0 || gainersLosers.losers.length > 0) && (
          <div className="mb-8">
            <TopGainersLosers
              gainers={gainersLosers.gainers}
              losers={gainersLosers.losers}
            />
          </div>
        )}

        {/* Hot Stocks Section - Platform USP */}
        <div className="mb-8 bg-gradient-to-r from-orange-50 to-red-50 dark:from-gray-800 dark:to-gray-700 rounded-lg p-6 border-2 border-orange-200 dark:border-orange-800">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center">
                <span className="mr-2">🔥</span>
                Hot Stocks - Platform's USP
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                45-50% Return Potential • 3-7 Months • Real-time Data from Screener.in
              </p>
            </div>
            <Link
              to="/hot-stocks"
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 font-bold shadow-lg transition-all"
            >
              View All Hot Stocks →
            </Link>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Our proprietary algorithm uses proven financial formulas (Piotroski F-Score, Magic Formula, CAN SLIM) 
              combined with real-time institutional accumulation data from Screener.in to identify stocks with high return potential.
            </p>
          </div>
        </div>

        {/* Upcoming IPOs Section */}
        <div className="mb-8 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700 rounded-lg p-6 border-2 border-purple-200 dark:border-purple-800">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center">
                <span className="mr-2">📈</span>
                Upcoming IPOs
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Real-time Grey Market Premium (GMP) • Subscription Status • Live Updates
              </p>
            </div>
            <Link
              to="/ipos"
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 font-bold shadow-lg transition-all"
            >
              View All IPOs →
            </Link>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Track upcoming IPOs with real-time Grey Market Premium (GMP) data. GMP indicates market sentiment 
              and expected listing gains. Auto-refreshes every 30 seconds.
            </p>
          </div>
        </div>

        {/* Market News */}
        {news.length > 0 && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Market News</h2>
              <Link
                to="/news"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                View All News →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {news.map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
            </div>
          </div>
        )}

        {/* Market Overview Stats */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Market Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Stocks</div>
              <div className="text-3xl font-bold text-gray-800 dark:text-white">{stocks.length}</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Your Watchlist</div>
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{watchlist.length}</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Active Markets</div>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">3</div>
            </div>
          </div>
        </div>

        {/* Trending Stocks */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Trending Stocks</h2>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-500 dark:text-gray-400">Loading stocks...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-500 dark:text-red-400">Error loading stocks. Please try again.</p>
            </div>
          ) : (
            <StockList
              stocks={stocks}
              onAddToWatchlist={handleAddToWatchlist}
              onRemoveFromWatchlist={handleRemoveFromWatchlist}
              watchlist={watchlist}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;

