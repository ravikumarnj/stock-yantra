import React from 'react';
import { Link } from 'react-router-dom';

const StockCard = ({ stock, onAddToWatchlist, onRemoveFromWatchlist, isInWatchlist = false }) => {
  const {
    symbol = 'N/A',
    name = 'Unknown',
    price = 0,
    change = 0,
    changePercent = 0,
    volume = 0,
  } = stock;

  const isPositive = change >= 0;
  const changeColor = isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  const bgColor = isPositive ? 'bg-green-50 dark:bg-green-900/30' : 'bg-red-50 dark:bg-red-900/30';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <Link to={`/stocks/${symbol}`} className="hover:underline">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{symbol}</h3>
          </Link>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{name}</p>
        </div>
        {onAddToWatchlist && (
          <button
            onClick={() => isInWatchlist ? onRemoveFromWatchlist(symbol) : onAddToWatchlist(symbol)}
            className={`
              p-2 rounded-full transition-colors
              ${isInWatchlist 
                ? 'text-yellow-500 hover:text-yellow-600' 
                : 'text-gray-400 hover:text-yellow-500'
              }
            `}
            title={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </button>
        )}
      </div>

      {/* Price and Change */}
      <div className="mb-4">
        <div className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
          ₹{typeof price === 'number' ? price.toFixed(2) : price}
        </div>
        <div className={`inline-flex items-center px-3 py-1 rounded-full ${bgColor}`}>
          <span className={`font-semibold ${changeColor}`}>
            {isPositive ? '+' : ''}{typeof change === 'number' ? change.toFixed(2) : change}
          </span>
          <span className={`ml-2 font-semibold ${changeColor}`}>
            ({isPositive ? '+' : ''}{typeof changePercent === 'number' ? changePercent.toFixed(2) : changePercent}%)
          </span>
        </div>
      </div>

      {/* Volume */}
      <div className="text-sm text-gray-500 dark:text-gray-400">
        <span className="font-medium">Volume:</span> {volume ? volume.toLocaleString() : 'N/A'}
      </div>

      {/* View Details Link */}
      <Link
        to={`/stocks/${symbol}`}
        className="mt-4 inline-block text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium text-sm"
      >
        View Details →
      </Link>
    </div>
  );
};

export default StockCard;

