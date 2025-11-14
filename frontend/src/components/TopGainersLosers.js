import React from 'react';
import { Link } from 'react-router-dom';

const TopGainersLosers = ({ gainers = [], losers = [] }) => {
  const StockRow = ({ stock, index, isGainer = true }) => {
    const changeColor = isGainer
      ? 'text-green-600 dark:text-green-400'
      : 'text-red-600 dark:text-red-400';
    const bgColor = isGainer
      ? 'bg-green-50 dark:bg-green-900/30'
      : 'bg-red-50 dark:bg-red-900/30';

    return (
      <Link
        to={`/stocks/${stock.symbol}`}
        className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
      >
        <div className="flex items-center space-x-3 flex-1">
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-6">
            {index + 1}
          </span>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-gray-800 dark:text-white truncate">
              {stock.symbol}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {stock.name}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="font-semibold text-gray-800 dark:text-white">
            ₹{typeof stock.price === 'number' ? stock.price.toFixed(2) : stock.price}
          </div>
          <div className={`text-sm font-semibold ${changeColor}`}>
            {isGainer ? '+' : ''}
            {typeof stock.changePercent === 'number'
              ? stock.changePercent.toFixed(2)
              : stock.changePercent}
            %
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Top Gainers */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center">
            <span className="text-green-500 mr-2">📈</span>
            Top Gainers
          </h3>
          <Link
            to="/market?tab=gainers"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            View All →
          </Link>
        </div>
        <div className="space-y-1">
          {gainers.slice(0, 5).map((stock, index) => (
            <StockRow key={stock.symbol} stock={stock} index={index} isGainer={true} />
          ))}
        </div>
      </div>

      {/* Top Losers */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center">
            <span className="text-red-500 mr-2">📉</span>
            Top Losers
          </h3>
          <Link
            to="/market?tab=losers"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            View All →
          </Link>
        </div>
        <div className="space-y-1">
          {losers.slice(0, 5).map((stock, index) => (
            <StockRow key={stock.symbol} stock={stock} index={index} isGainer={false} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TopGainersLosers;

