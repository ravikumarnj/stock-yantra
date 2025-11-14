import React from 'react';
import { Link } from 'react-router-dom';

const MarketIndices = ({ indices }) => {
  if (!indices) return null;

  const formatValue = (value) => {
    return typeof value === 'number' ? value.toFixed(2) : value;
  };

  const IndexCard = ({ index }) => {
    const isPositive = index.change >= 0;
    const changeColor = isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
    const bgColor = isPositive ? 'bg-green-50 dark:bg-green-900/30' : 'bg-red-50 dark:bg-red-900/30';

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
        <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">{index.name}</h3>
        <div className="text-2xl font-bold text-gray-800 dark:text-white mb-1">
          {formatValue(index.value)}
        </div>
        <div className={`inline-flex items-center px-2 py-1 rounded ${bgColor}`}>
          <span className={`text-sm font-semibold ${changeColor}`}>
            {isPositive ? '+' : ''}{formatValue(index.change)}
          </span>
          <span className={`ml-2 text-sm font-semibold ${changeColor}`}>
            ({isPositive ? '+' : ''}{formatValue(index.changePercent)}%)
          </span>
        </div>
        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          H: {formatValue(index.high)} | L: {formatValue(index.low)}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Market Indices</h2>
        <Link
          to="/market"
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          View All →
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.values(indices).map((index, idx) => (
          <IndexCard key={idx} index={index} />
        ))}
      </div>
    </div>
  );
};

export default MarketIndices;

