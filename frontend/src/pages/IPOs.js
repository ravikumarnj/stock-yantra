import React, { useState, useEffect } from 'react';
import { ipoAPI } from '../services/api';
import IPOCard from '../components/IPOCard';

const IPOs = () => {
  const [ipos, setIPOs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('issueDate');

  useEffect(() => {
    fetchIPOs();
  }, []);

  const fetchIPOs = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await ipoAPI.getAll();
      const data = response.data?.data || response.data || [];
      
      // Sort IPOs
      const sorted = [...data].sort((a, b) => {
        if (sortBy === 'issueDate') {
          return new Date(a.issueDate) - new Date(b.issueDate);
        } else if (sortBy === 'gmp') {
          return (b.gmp?.current || 0) - (a.gmp?.current || 0);
        } else if (sortBy === 'subscription') {
          return (b.subscription?.total || 0) - (a.subscription?.total || 0);
        }
        return 0;
      });
      
      setIPOs(sorted);
    } catch (err) {
      console.error('Error fetching IPOs:', err);
      setError('Failed to load IPO data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (ipos.length > 0) {
      fetchIPOs(); // Re-sort when sortBy changes
    }
  }, [sortBy]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading IPO data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <p className="text-red-600 dark:text-red-400">{error}</p>
            <button
              onClick={fetchIPOs}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2 flex items-center">
            <span className="mr-3">📈</span>
            Upcoming IPOs
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Real-time Grey Market Premium (GMP) and subscription data
          </p>
        </div>

        {/* Sort Options */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            onClick={() => setSortBy('issueDate')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              sortBy === 'issueDate'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Sort by Issue Date
          </button>
          <button
            onClick={() => setSortBy('gmp')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              sortBy === 'gmp'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Sort by GMP
          </button>
          <button
            onClick={() => setSortBy('subscription')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              sortBy === 'subscription'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Sort by Subscription
          </button>
        </div>

        {/* IPO Cards */}
        {ipos.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No upcoming IPOs found
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Check back later for new IPO listings
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {ipos.map((ipo) => (
              <IPOCard key={ipo.symbol} ipo={ipo} />
            ))}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            💡 About Grey Market Premium (GMP)
          </h2>
          <div className="text-sm text-gray-700 dark:text-gray-300 space-y-2">
            <p>
              <strong>Grey Market Premium (GMP)</strong> is the premium at which IPO shares are traded
              in the grey market before official listing. It indicates market sentiment and expected
              listing price.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li><strong>Premium:</strong> Positive GMP indicates strong demand and expected listing gain</li>
              <li><strong>Discount:</strong> Negative GMP suggests weak demand and possible listing loss</li>
              <li><strong>Par:</strong> GMP at zero means listing at issue price</li>
            </ul>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              GMP data is updated in real-time. Auto-refresh every 30 seconds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IPOs;

