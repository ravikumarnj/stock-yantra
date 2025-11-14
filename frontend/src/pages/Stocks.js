import React, { useState, useEffect } from 'react';
import { stocksAPI, watchlistAPI } from '../services/api';
import StockList from '../components/StockList';
import SearchBar from '../components/SearchBar';

const Stocks = ({ isAuthenticated }) => {
  const [stocks, setStocks] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchStocks();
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
        {
          symbol: 'HINDUNILVR',
          name: 'Hindustan Unilever Ltd',
          price: 2567.30,
          change: 15.60,
          changePercent: 0.61,
          volume: 6789012,
        },
        {
          symbol: 'ITC',
          name: 'ITC Ltd',
          price: 456.75,
          change: 5.25,
          changePercent: 1.16,
          volume: 7890123,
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

  const filteredStocks = stocks.filter((stock) =>
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">All Stocks</h1>
          <div className="max-w-md">
            <SearchBar
              placeholder="Search stocks by symbol or name..."
              onSelectStock={(stock) => setSearchQuery(stock.symbol)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading stocks...</p>
          </div>
        ) : (
          <>
            {searchQuery && (
              <div className="mb-4 text-gray-600 dark:text-gray-400">
                Showing {filteredStocks.length} result{filteredStocks.length !== 1 ? 's' : ''} for "{searchQuery}"
              </div>
            )}
            <StockList
              stocks={filteredStocks}
              onAddToWatchlist={handleAddToWatchlist}
              onRemoveFromWatchlist={handleRemoveFromWatchlist}
              watchlist={watchlist}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Stocks;

