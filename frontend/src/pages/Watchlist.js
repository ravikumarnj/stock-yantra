import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { watchlistAPI, stocksAPI } from '../services/api';
import StockList from '../components/StockList';

const Watchlist = ({ isAuthenticated }) => {
  const [watchlist, setWatchlist] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchWatchlist();
  }, [isAuthenticated, navigate]);

  const fetchWatchlist = async () => {
    try {
      setIsLoading(true);
      const response = await watchlistAPI.get();
      const watchlistData = response.data?.data || response.data || [];
      setWatchlist(watchlistData);

      // Fetch detailed stock data for each watchlist item
      const stockPromises = watchlistData.map(async (item) => {
        try {
          const symbol = item.symbol || item;
          const stockResponse = await stocksAPI.getBySymbol(symbol);
          return stockResponse.data?.data || stockResponse.data;
        } catch (error) {
          console.error(`Error fetching stock ${item.symbol}:`, error);
          // Return mock data if API fails
          return {
            symbol: item.symbol || item,
            name: 'Loading...',
            price: 0,
            change: 0,
            changePercent: 0,
            volume: 0,
          };
        }
      });

      const stockData = await Promise.all(stockPromises);
      setStocks(stockData.filter(Boolean));
    } catch (error) {
      console.error('Error fetching watchlist:', error);
      // Mock data for development - Indian stocks
      setWatchlist([
        { symbol: 'RELIANCE' },
        { symbol: 'TCS' },
      ]);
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
      ]);
    } finally {
      setIsLoading(false);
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

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">My Watchlist</h1>
          <p className="text-gray-600 dark:text-gray-400">Track your favorite stocks in one place</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading your watchlist...</p>
          </div>
        ) : stocks.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <div className="text-6xl mb-4">⭐</div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Your watchlist is empty</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Start adding stocks to track them here</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Stocks
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
              <p className="text-gray-700 dark:text-gray-300">
                You are tracking <span className="font-bold text-blue-600 dark:text-blue-400">{stocks.length}</span> stock{stocks.length !== 1 ? 's' : ''}
              </p>
            </div>
            <StockList
              stocks={stocks}
              onRemoveFromWatchlist={handleRemoveFromWatchlist}
              watchlist={watchlist}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Watchlist;

