import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { newsAPI } from '../services/api';

const NewsTicker = () => {
  const [news, setNews] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    fetchNews();
    const interval = setInterval(() => {
      if (!isPaused) {
        setCurrentIndex((prev) => (prev + 1) % news.length);
      }
    }, 5000); // Change news every 5 seconds

    return () => clearInterval(interval);
  }, [news.length, isPaused]);

  const fetchNews = async () => {
    try {
      const response = await newsAPI.getAll({ limit: 10 });
      const newsData = response.data?.data || response.data || [];
      setNews(newsData);
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };

  if (news.length === 0) {
    return null;
  }

  const currentNews = news[currentIndex];

  const getSentimentColor = (sentiment) => {
    if (sentiment === 'positive') return 'text-green-600 dark:text-green-400';
    if (sentiment === 'negative') return 'text-red-600 dark:text-red-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  const formatTime = (date) => {
    const now = new Date();
    const newsDate = new Date(date);
    const diffInHours = Math.floor((now - newsDate) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <div 
      className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-gray-800 dark:to-gray-700 text-white py-2 px-4 shadow-md"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto flex items-center gap-4">
        <div className="flex items-center gap-2 min-w-[120px]">
          <span className="text-sm font-bold bg-white/20 px-2 py-1 rounded">📰 NEWS</span>
        </div>
        
        <div className="flex-1 overflow-hidden">
          <div className="flex items-center gap-3">
            <div className={`flex-shrink-0 w-2 h-2 rounded-full ${
              currentNews.sentiment === 'positive' ? 'bg-green-400' : 
              currentNews.sentiment === 'negative' ? 'bg-red-400' : 
              'bg-yellow-400'
            } animate-pulse`}></div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {currentNews.stockSymbol && (
                  <Link 
                    to={`/stocks/${currentNews.stockSymbol}`}
                    className="font-semibold hover:underline text-yellow-200"
                  >
                    {currentNews.stockSymbol}
                  </Link>
                )}
                <span className="text-sm">{currentNews.title}</span>
                <span className="text-xs opacity-75">• {formatTime(currentNews.publishedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 min-w-[100px] justify-end">
          <span className="text-xs opacity-75">
            {currentIndex + 1} / {news.length}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setCurrentIndex((prev) => (prev - 1 + news.length) % news.length)}
              className="p-1 hover:bg-white/20 rounded transition"
              aria-label="Previous news"
            >
              ←
            </button>
            <button
              onClick={() => setCurrentIndex((prev) => (prev + 1) % news.length)}
              className="p-1 hover:bg-white/20 rounded transition"
              aria-label="Next news"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsTicker;

