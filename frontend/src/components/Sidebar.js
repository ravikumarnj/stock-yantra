import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = ({ isAuthenticated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/hot-stocks', label: '🔥 Hot Stocks', icon: '🔥', highlight: true },
    { path: '/ipos', label: '📈 IPOs', icon: '📈' },
    { path: '/quarterly-results', label: '📊 Quarterly Results', icon: '📊' },
    { path: '/market', label: 'Market', icon: '📊' },
    { path: '/stocks', label: 'All Stocks', icon: '📈' },
    { path: '/screener', label: 'Screener', icon: '🔍' },
    { path: '/news', label: 'News', icon: '📰' },
    { path: '/watchlist', label: 'Watchlist', icon: '⭐', requiresAuth: true },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-20 left-4 z-40 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          {isOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-30
          w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          pt-16 md:pt-0
        `}
      >
        <div className="h-full overflow-y-auto py-4">
          <nav className="space-y-2 px-4">
            {navItems.map((item) => {
              // Skip auth-required items if not authenticated
              if (item.requiresAuth && !isAuthenticated) return null;

              const isHighlighted = item.highlight;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                    ${
                      isHighlighted
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold shadow-md'
                        : isActive(item.path)
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-semibold'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }
                  `}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Additional Info */}
          <div className="mt-8 px-4">
            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">💡 Quick Tips</h3>
              <p className="text-xs text-blue-700 dark:text-blue-400">
                Add stocks to your watchlist to track them easily. Use search to find any stock.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;

