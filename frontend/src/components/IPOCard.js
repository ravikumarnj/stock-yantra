import React, { useState, useEffect } from 'react';
import { ipoAPI } from '../services/api';

const IPOCard = ({ ipo }) => {
  const [gmp, setGMP] = useState(ipo.gmp);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Auto-refresh GMP every 30 seconds
    const interval = setInterval(async () => {
      try {
        setIsRefreshing(true);
        const response = await ipoAPI.getGMP(ipo.symbol);
        if (response.data?.data) {
          setGMP(response.data.data);
        }
      } catch (error) {
        console.error('Error refreshing GMP:', error);
      } finally {
        setIsRefreshing(false);
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [ipo.symbol]);

  const getGMPColor = (status) => {
    if (status === 'premium') return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30';
    if (status === 'discount') return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30';
    return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700';
  };

  const getDaysUntil = (date) => {
    const now = new Date();
    const target = new Date(date);
    const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
            {ipo.companyName}
          </h3>
          <div className="flex items-center space-x-3 text-sm text-gray-500 dark:text-gray-400">
            <span className="font-semibold">{ipo.symbol}</span>
            <span>•</span>
            <span>{ipo.sector}</span>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-lg text-sm font-semibold ${getGMPColor(gmp?.status || 'premium')}`}>
          {gmp?.status?.toUpperCase() || 'PREMIUM'}
        </div>
      </div>

      {/* GMP Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-semibold text-gray-600 dark:text-gray-400">
            Grey Market Premium (GMP)
          </div>
          {isRefreshing && (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          )}
        </div>
        <div className="flex items-end space-x-4">
          <div>
            <div className="text-3xl font-bold text-gray-800 dark:text-white">
              ₹{gmp?.current || 0}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Current GMP
            </div>
          </div>
          {gmp?.change !== undefined && (
            <div className={`text-lg font-semibold ${gmp.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {gmp.change >= 0 ? '+' : ''}₹{gmp.change} ({gmp.changePercent >= 0 ? '+' : ''}{gmp.changePercent}%)
            </div>
          )}
        </div>
        {gmp?.lastUpdated && (
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Last updated: {new Date(gmp.lastUpdated).toLocaleTimeString()}
          </div>
        )}
      </div>

      {/* IPO Details */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Issue Size</div>
          <div className="text-sm font-semibold text-gray-800 dark:text-white">{ipo.issueSize}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Price Range</div>
          <div className="text-sm font-semibold text-gray-800 dark:text-white">{ipo.priceRange}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Issue Date</div>
          <div className="text-sm font-semibold text-gray-800 dark:text-white">
            {formatDate(ipo.issueDate)}
          </div>
          <div className="text-xs text-blue-600 dark:text-blue-400">
            {getDaysUntil(ipo.issueDate)} days to go
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Listing Date</div>
          <div className="text-sm font-semibold text-gray-800 dark:text-white">
            {formatDate(ipo.listingDate)}
          </div>
        </div>
      </div>

      {/* Subscription Status */}
      {ipo.subscription && (
        <div className="mb-4">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Subscription Status</div>
          <div className="grid grid-cols-4 gap-2">
            <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
              <div className="text-xs text-gray-500 dark:text-gray-400">QIB</div>
              <div className="text-sm font-semibold text-gray-800 dark:text-white">
                {ipo.subscription.qib}x
              </div>
            </div>
            <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
              <div className="text-xs text-gray-500 dark:text-gray-400">NII</div>
              <div className="text-sm font-semibold text-gray-800 dark:text-white">
                {ipo.subscription.nii}x
              </div>
            </div>
            <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
              <div className="text-xs text-gray-500 dark:text-gray-400">Retail</div>
              <div className="text-sm font-semibold text-gray-800 dark:text-white">
                {ipo.subscription.retail}x
              </div>
            </div>
            <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
              <div className="text-xs text-gray-500 dark:text-gray-400">Total</div>
              <div className="text-sm font-semibold text-gray-800 dark:text-white">
                {ipo.subscription.total}x
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Additional Info */}
      <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          <div>Lot Size: {ipo.lotSize} shares</div>
          <div>Min Investment: ₹{ipo.minInvestment?.toLocaleString()}</div>
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 text-right">
          <div>{ipo.exchange}</div>
          <div>{ipo.leadManager}</div>
        </div>
      </div>
    </div>
  );
};

export default IPOCard;

