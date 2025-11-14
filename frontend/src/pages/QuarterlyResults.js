import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quarterlyResultsAPI } from '../services/api';

const QuarterlyResults = () => {
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSector, setSelectedSector] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState('current'); // current, previous, next

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await quarterlyResultsAPI.getAll();
      const data = response.data?.data || response.data;
      setResults(data);
      
      // Set default month to current month
      const today = new Date();
      const currentMonth = today.getMonth();
      const currentYear = today.getFullYear();
      
      // Check which month has the most results
      const monthResults = groupByMonth(data.results || []);
      const months = Object.keys(monthResults).sort();
      
      // Find current month or closest
      const currentMonthKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
      if (monthResults[currentMonthKey]) {
        setSelectedMonth('current');
      } else if (months.length > 0) {
        // Set to first available month
        const firstMonth = months[0];
        if (firstMonth < currentMonthKey) {
          setSelectedMonth('previous');
        } else {
          setSelectedMonth('next');
        }
      }
    } catch (err) {
      console.error('Error fetching quarterly results:', err);
      setError('Failed to load quarterly results. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const groupByMonth = (resultsList) => {
    const grouped = {};
    resultsList.forEach(result => {
      const date = new Date(result.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(result);
    });
    
    // Sort results within each month by date
    Object.keys(grouped).forEach(key => {
      grouped[key].sort((a, b) => new Date(a.date) - new Date(b.date));
    });
    
    return grouped;
  };

  const getMonthLabel = (monthKey) => {
    const [year, month] = monthKey.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short',
      year: 'numeric' 
    });
  };

  const getStatusBadge = (status) => {
    if (status === 'announced') {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          ✓ Announced
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
        📅 Upcoming
      </span>
    );
  };

  const getSectorColor = (sector) => {
    const colors = {
      'IT': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'Banking': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'Pharma': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      'Auto': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      'FMCG': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      'Energy': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      'Telecom': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
      'Infrastructure': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    };
    return colors[sector] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
  };

  // Get months data
  const monthGroups = results ? groupByMonth(results.results || []) : {};
  const sortedMonths = Object.keys(monthGroups).sort();
  
  // Get current, previous, and next month keys
  const today = new Date();
  const currentMonthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  
  let previousMonthKey = null;
  let nextMonthKey = null;
  
  const currentIndex = sortedMonths.findIndex(m => m >= currentMonthKey);
  if (currentIndex > 0) {
    previousMonthKey = sortedMonths[currentIndex - 1];
  }
  if (currentIndex < sortedMonths.length - 1) {
    nextMonthKey = sortedMonths[currentIndex + 1];
  }
  if (currentIndex === -1 && sortedMonths.length > 0) {
    // Current month not found, use first available
    previousMonthKey = null;
    nextMonthKey = sortedMonths[0];
  }

  // Get selected month's results
  let selectedMonthKey = currentMonthKey;
  if (selectedMonth === 'previous' && previousMonthKey) {
    selectedMonthKey = previousMonthKey;
  } else if (selectedMonth === 'next' && nextMonthKey) {
    selectedMonthKey = nextMonthKey;
  } else if (selectedMonth === 'current') {
    // Find closest month to current
    if (sortedMonths.length > 0) {
      const closest = sortedMonths.find(m => m >= currentMonthKey) || sortedMonths[sortedMonths.length - 1];
      selectedMonthKey = closest;
    }
  }

  // Filter results for selected month
  const monthResults = monthGroups[selectedMonthKey] || [];
  const filteredResults = monthResults.filter(result => {
    const sectorMatch = selectedSector === 'All' || result.sector === selectedSector;
    const statusMatch = selectedStatus === 'All' || result.status === selectedStatus;
    return sectorMatch && statusMatch;
  });

  // Group filtered results by date
  const groupedByDate = filteredResults.reduce((acc, result) => {
    if (!acc[result.date]) {
      acc[result.date] = [];
    }
    acc[result.date].push(result);
    return acc;
  }, {});

  // Sort dates
  const sortedDates = Object.keys(groupedByDate).sort((a, b) => new Date(a) - new Date(b));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading quarterly results...</p>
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
              onClick={fetchResults}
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
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            📊 Quarterly Results Calendar
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Past 1 Month & Next 1 Month • Month-wise Navigation • Real-time Updates
          </p>
        </div>

        {/* Month Navigation */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Navigate:</span>
              <button
                onClick={() => setSelectedMonth('previous')}
                disabled={!previousMonthKey}
                className={`px-4 py-2 rounded-lg font-semibold transition ${
                  previousMonthKey
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                ← Previous Month
              </button>
              <button
                onClick={() => setSelectedMonth('current')}
                className={`px-4 py-2 rounded-lg font-semibold transition ${
                  selectedMonth === 'current'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
                }`}
              >
                Current Month
              </button>
              <button
                onClick={() => setSelectedMonth('next')}
                disabled={!nextMonthKey}
                className={`px-4 py-2 rounded-lg font-semibold transition ${
                  nextMonthKey
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                Next Month →
              </button>
            </div>
            
            <div className="text-lg font-bold text-gray-800 dark:text-white">
              {selectedMonthKey ? getMonthLabel(selectedMonthKey) : 'No Data'}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sector
              </label>
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Sectors</option>
                {results?.sectors?.map((sector) => (
                  <option key={sector} value={sector}>
                    {sector}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Results</option>
                <option value="announced">Announced</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Calendar for Selected Month */}
        <div className="space-y-6">
          {sortedDates.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-md">
              <p className="text-gray-500 dark:text-gray-400">
                No results found for {selectedMonthKey ? getMonthLabel(selectedMonthKey) : 'selected month'} with current filters.
              </p>
            </div>
          ) : (
            sortedDates.map((date) => {
              const isPast = new Date(date) < new Date();
              return (
                <div
                  key={date}
                  className={`bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden ${
                    isPast ? 'border-l-4 border-green-500' : 'border-l-4 border-blue-500'
                  }`}
                >
                  <div className={`px-6 py-4 ${
                    isPast ? 'bg-green-50 dark:bg-green-900/20' : 'bg-blue-50 dark:bg-blue-900/20'
                  }`}>
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                      {formatDate(date)}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {groupedByDate[date].length} {groupedByDate[date].length === 1 ? 'result' : 'results'}
                    </p>
                  </div>

                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {groupedByDate[date].map((result, idx) => (
                        <div
                          key={idx}
                          className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <Link
                                to={`/stocks/${result.symbol}`}
                                className="text-lg font-bold text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                {result.symbol}
                              </Link>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {result.name}
                              </p>
                            </div>
                            {getStatusBadge(result.status)}
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500 dark:text-gray-400">Quarter:</span>
                              <span className="text-sm font-semibold text-gray-800 dark:text-white">
                                {result.quarter}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500 dark:text-gray-400">Sector:</span>
                              <span className={`text-xs px-2 py-1 rounded ${getSectorColor(result.sector)}`}>
                                {result.sector}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500 dark:text-gray-400">Time:</span>
                              <span className="text-sm text-gray-800 dark:text-white">
                                {result.time}
                              </span>
                            </div>

                            {result.status === 'announced' && (
                              <>
                                {result.revenue && (
                                  <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">Revenue:</span>
                                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                                      ₹{result.revenue}
                                    </span>
                                  </div>
                                )}
                                {result.profit && (
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">Profit:</span>
                                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                                      ₹{result.profit}
                                    </span>
                                  </div>
                                )}
                                {result.revenueGrowth && (
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">Revenue Growth:</span>
                                    <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                                      {result.revenueGrowth}
                                    </span>
                                  </div>
                                )}
                                {result.profitGrowth && (
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">Profit Growth:</span>
                                    <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                                      {result.profitGrowth}
                                    </span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary */}
        {results && (
          <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Total Results</div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">
                  {results.totalResults}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">This Month</div>
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {monthResults.length}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Announced</div>
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {results.results?.filter(r => r.status === 'announced').length || 0}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Upcoming</div>
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {results.results?.filter(r => r.status === 'upcoming').length || 0}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuarterlyResults;
