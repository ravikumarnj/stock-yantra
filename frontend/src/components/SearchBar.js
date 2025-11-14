import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { stocksAPI } from '../services/api';

const SearchBar = ({ onSelectStock, placeholder = "Search stocks..." }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (query.length > 1) {
      setIsLoading(true);
      const timeoutId = setTimeout(() => {
        searchStocks(query);
      }, 300); // Debounce

      return () => {
        clearTimeout(timeoutId);
        setIsLoading(false);
      };
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [query]);

  const searchStocks = async (searchQuery) => {
    try {
      const response = await stocksAPI.search(searchQuery);
      setResults(response.data?.data || response.data || []);
      setIsOpen(true);
    } catch (error) {
      console.error('Search error:', error);
      // Mock data for development - Indian stocks
      setResults([
        { symbol: 'RELIANCE', name: 'Reliance Industries Ltd' },
        { symbol: 'TCS', name: 'Tata Consultancy Services Ltd' },
        { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd' },
      ]);
      setIsOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (stock) => {
    setQuery('');
    setIsOpen(false);
    if (onSelectStock) {
      onSelectStock(stock);
    } else {
      navigate(`/stocks/${stock.symbol}`);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && query) {
      navigate(`/search?q=${query}`);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500"
        />
        <span className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500">🔍</span>
        {isLoading && (
          <span className="absolute right-3 top-3.5">
            <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </span>
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-64 overflow-y-auto">
          {results.map((stock, index) => (
            <button
              key={stock.symbol || index}
              onClick={() => handleSelect(stock)}
              className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-b-0"
            >
              <div className="font-semibold text-gray-800 dark:text-white">{stock.symbol}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{stock.name}</div>
            </button>
          ))}
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default SearchBar;

