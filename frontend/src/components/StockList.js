import React from 'react';
import StockCard from './StockCard';

const StockList = ({ stocks, onAddToWatchlist, onRemoveFromWatchlist, watchlist = [] }) => {
  if (!stocks || stocks.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400 text-lg">No stocks found</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Try searching for a different stock</p>
      </div>
    );
  }

  const isInWatchlist = (symbol) => {
    return watchlist.some((item) => item.symbol === symbol || item === symbol);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {stocks.map((stock, index) => (
        <StockCard
          key={stock.symbol || index}
          stock={stock}
          onAddToWatchlist={onAddToWatchlist}
          onRemoveFromWatchlist={onRemoveFromWatchlist}
          isInWatchlist={isInWatchlist(stock.symbol)}
        />
      ))}
    </div>
  );
};

export default StockList;

