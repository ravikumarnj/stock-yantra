import React, { useState, useEffect } from 'react';
import { quarterlyResultsAPI } from '../services/api';

const QuarterlyResultsTicker = () => {
  const [results, setResults] = useState([]);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    fetchTodaysResults();
  }, []);

  const fetchTodaysResults = async () => {
    try {
      const response = await quarterlyResultsAPI.getAll();
      const data = response.data?.data || response.data;
      
      if (!data || !data.results) {
        // Mock data for testing if API fails
        const mockData = {
          results: [
            { companyName: 'RELIANCE', date: new Date(), quarter: 'Q2 FY24', sector: 'Energy' },
            { companyName: 'TCS', date: new Date(Date.now() + 86400000), quarter: 'Q2 FY24', sector: 'IT' },
            { companyName: 'HDFC BANK', date: new Date(Date.now() + 172800000), quarter: 'Q2 FY24', sector: 'Banking' },
            { companyName: 'INFOSYS', date: new Date(), quarter: 'Q2 FY24', sector: 'IT' },
            { companyName: 'ICICI BANK', date: new Date(Date.now() + 86400000), quarter: 'Q2 FY24', sector: 'Banking' },
          ]
        };
        setResults([...mockData.results, ...mockData.results]);
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const nextTwoDays = new Date(today);
      nextTwoDays.setDate(nextTwoDays.getDate() + 2);

      const upcomingResults = (data.results || []).filter(result => {
        if (!result.date) return false;
        const resultDate = new Date(result.date);
        resultDate.setHours(0, 0, 0, 0);
        return resultDate >= today && resultDate <= nextTwoDays;
      });

      upcomingResults.sort((a, b) => {
        const dateCompare = new Date(a.date || 0) - new Date(b.date || 0);
        if (dateCompare !== 0) return dateCompare;
        return (a.companyName || '').localeCompare(b.companyName || '');
      });
      
      setResults([...upcomingResults, ...upcomingResults]);
    } catch (error) {
      console.error('Error fetching quarterly results:', error);
    }
  };

  if (results.length === 0) {
    return null;
  }

  const getDateLabel = (dateString) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const getSectorColor = (sector) => {
    const colors = {
      'IT': 'bg-blue-500',
      'Banking': 'bg-green-500',
      'Pharma': 'bg-purple-500',
      'Auto': 'bg-orange-500',
      'FMCG': 'bg-yellow-500',
      'Energy': 'bg-red-500',
      'Telecom': 'bg-indigo-500',
      'Infrastructure': 'bg-gray-500',
    };
    return colors[sector] || 'bg-gray-500';
  };

  return (
    <div 
      className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-gray-800 dark:to-gray-700 text-white py-2 shadow-md overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative h-10 overflow-hidden">
        <div 
          className={`flex items-center h-full ${isPaused ? 'animation-paused' : 'animate-marquee'}`}
          style={{ 
            display: 'inline-flex',
            whiteSpace: 'nowrap',
            animationDuration: `${results.length * 2}s`
          }}
        >
          {results.map((result, index) => (
            <div 
              key={`${result.companyName || 'company'}-${index}`} 
              className="inline-flex items-center mx-4 px-4 py-1 bg-white/10 rounded-lg flex-shrink-0"
            >
              <div className={`w-2 h-2 rounded-full mr-2 ${getSectorColor(result.sector)}`}></div>
              <span className="font-semibold mr-2">{result.companyName || 'N/A'}</span>
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded mr-2">
                {getDateLabel(result.date)}
              </span>
              <span className="text-xs font-medium">
                {result.quarter} • {result.sector || 'N/A'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee linear infinite;
        }
        .animation-paused {
          animation-play-state: paused !important;
        }
      `}</style>
    </div>
  );
};

export default QuarterlyResultsTicker;
