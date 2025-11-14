import React from 'react';
import { Link } from 'react-router-dom';

const NewsCard = ({ news }) => {
  const getTimeAgo = (date) => {
    const now = new Date();
    const published = new Date(date);
    const diffInHours = Math.floor((now - published) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  };

  const sentimentColor = {
    positive: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
    negative: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
    neutral: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <span
              className={`px-2 py-1 rounded text-xs font-semibold ${
                sentimentColor[news.sentiment] || sentimentColor.neutral
              }`}
            >
              {news.sentiment}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {news.category}
            </span>
            {news.stockSymbol && (
              <Link
                to={`/stocks/${news.stockSymbol}`}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                {news.stockSymbol}
              </Link>
            )}
          </div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2 hover:text-blue-600 dark:hover:text-blue-400">
            {news.title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
            {news.summary}
          </p>
        </div>
      </div>
      <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
        <span>{news.source}</span>
        <span>{getTimeAgo(news.publishedAt)}</span>
      </div>
    </div>
  );
};

export default NewsCard;

