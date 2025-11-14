import React, { useState, useEffect } from 'react';
import { screenerAPI } from '../services/api';
import StockList from '../components/StockList';

const Screener = ({ isAuthenticated }) => {
  const [stocks, setStocks] = useState([]);
  const [presets, setPresets] = useState([]);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    minChangePercent: '',
    maxChangePercent: '',
    minVolume: '',
    minPE: '',
    maxPE: '',
    minDividendYield: '',
    sortBy: 'changePercent',
    sortOrder: 'desc',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(null);

  useEffect(() => {
    fetchPresets();
    fetchStocks(); // Load initial results
  }, []);

  const fetchPresets = async () => {
    try {
      const response = await screenerAPI.getPresets();
      setPresets(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching presets:', error);
    }
  };

  const fetchStocks = async (customFilters = null) => {
    try {
      setIsLoading(true);
      const filtersToUse = customFilters || filters;
      const cleanFilters = Object.fromEntries(
        Object.entries(filtersToUse).filter(([_, v]) => v !== '' && v !== null)
      );
      
      const response = await screenerAPI.screen(cleanFilters);
      setStocks(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error screening stocks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const handleApplyFilters = () => {
    fetchStocks();
  };

  const handlePresetClick = (preset) => {
    setSelectedPreset(preset.id);
    setFilters({ ...filters, ...preset.filters });
    fetchStocks({ ...filters, ...preset.filters });
  };

  const handleReset = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      minChangePercent: '',
      maxChangePercent: '',
      minVolume: '',
      minPE: '',
      maxPE: '',
      minDividendYield: '',
      sortBy: 'changePercent',
      sortOrder: 'desc',
    });
    setSelectedPreset(null);
    fetchStocks({
      minPrice: '',
      maxPrice: '',
      minChangePercent: '',
      maxChangePercent: '',
      minVolume: '',
      minPE: '',
      maxPE: '',
      minDividendYield: '',
      sortBy: 'changePercent',
      sortOrder: 'desc',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Stock Screener</h1>
          <p className="text-gray-600 dark:text-gray-400">Filter stocks based on technical and fundamental parameters</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 sticky top-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-800 dark:text-white">Filters</h2>
                <button
                  onClick={handleReset}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Reset
                </button>
              </div>

              {/* Presets */}
              {presets.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Quick Filters
                  </h3>
                  <div className="space-y-2">
                    {presets.map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handlePresetClick(preset)}
                        className={`
                          w-full text-left px-3 py-2 rounded text-sm transition-colors
                          ${
                            selectedPreset === preset.id
                              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                          }
                        `}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Filters */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Min Price (₹)
                  </label>
                  <input
                    type="number"
                    value={filters.minPrice}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Max Price (₹)
                  </label>
                  <input
                    type="number"
                    value={filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                    placeholder="10000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Min Change (%)
                  </label>
                  <input
                    type="number"
                    value={filters.minChangePercent}
                    onChange={(e) => handleFilterChange('minChangePercent', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                    placeholder="-10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Max Change (%)
                  </label>
                  <input
                    type="number"
                    value={filters.maxChangePercent}
                    onChange={(e) => handleFilterChange('maxChangePercent', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                    placeholder="10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Min Volume
                  </label>
                  <input
                    type="number"
                    value={filters.minVolume}
                    onChange={(e) => handleFilterChange('minVolume', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                    placeholder="1000000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    P/E Ratio Range
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={filters.minPE}
                      onChange={(e) => handleFilterChange('minPE', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                      placeholder="Min"
                    />
                    <input
                      type="number"
                      value={filters.maxPE}
                      onChange={(e) => handleFilterChange('maxPE', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                      placeholder="Max"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Min Dividend Yield (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={filters.minDividendYield}
                    onChange={(e) => handleFilterChange('minDividendYield', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Sort By
                  </label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                  >
                    <option value="changePercent">Change %</option>
                    <option value="price">Price</option>
                    <option value="volume">Volume</option>
                    <option value="peRatio">P/E Ratio</option>
                    <option value="dividendYield">Dividend Yield</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Order
                  </label>
                  <select
                    value={filters.sortOrder}
                    onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm"
                  >
                    <option value="desc">Descending</option>
                    <option value="asc">Ascending</option>
                  </select>
                </div>

                <button
                  onClick={handleApplyFilters}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Results ({stocks.length})
              </h2>
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-500 dark:text-gray-400">Screening stocks...</p>
              </div>
            ) : stocks.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <p className="text-gray-500 dark:text-gray-400">No stocks match your criteria</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                  Try adjusting your filters
                </p>
              </div>
            ) : (
              <StockList stocks={stocks} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Screener;

