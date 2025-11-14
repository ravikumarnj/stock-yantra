import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { marketAPI } from '../services/api';
import MarketIndices from '../components/MarketIndices';
import TopGainersLosers from '../components/TopGainersLosers';
import StockList from '../components/StockList';

const Market = ({ isAuthenticated }) => {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  
  const [indices, setIndices] = useState(null);
  const [gainersLosers, setGainersLosers] = useState({ gainers: [], losers: [] });
  const [highVolume, setHighVolume] = useState([]);
  const [week52High, setWeek52High] = useState([]);
  const [week52Low, setWeek52Low] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMarketData();
  }, []);

  const fetchMarketData = async () => {
    try {
      setIsLoading(true);
      const [indicesRes, gainersLosersRes, highVolumeRes, week52Res] = await Promise.all([
        marketAPI.getIndices(),
        marketAPI.getGainersLosers(),
        marketAPI.getHighVolume(),
        marketAPI.get52Week(),
      ]);
      
      setIndices(indicesRes.data?.data || indicesRes.data);
      setGainersLosers(gainersLosersRes.data?.data || gainersLosersRes.data || { gainers: [], losers: [] });
      setHighVolume(highVolumeRes.data?.data || highVolumeRes.data || []);
      setWeek52High(week52Res.data?.data?.near52WeekHigh || week52Res.data?.near52WeekHigh || []);
      setWeek52Low(week52Res.data?.data?.near52WeekLow || week52Res.data?.near52WeekLow || []);
    } catch (error) {
      console.error('Error fetching market data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'gainers', label: 'Top Gainers' },
    { id: 'losers', label: 'Top Losers' },
    { id: 'volume', label: 'High Volume' },
    { id: '52high', label: '52W High' },
    { id: '52low', label: '52W Low' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <>
            {indices && (
              <div className="mb-8">
                <MarketIndices indices={indices} />
              </div>
            )}
            {(gainersLosers.gainers.length > 0 || gainersLosers.losers.length > 0) && (
              <div className="mb-8">
                <TopGainersLosers
                  gainers={gainersLosers.gainers}
                  losers={gainersLosers.losers}
                />
              </div>
            )}
            {highVolume.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  High Volume Stocks
                </h2>
                <StockList stocks={highVolume} />
              </div>
            )}
          </>
        );
      case 'gainers':
        return (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Top Gainers
            </h2>
            <StockList stocks={gainersLosers.gainers} />
          </div>
        );
      case 'losers':
        return (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Top Losers
            </h2>
            <StockList stocks={gainersLosers.losers} />
          </div>
        );
      case 'volume':
        return (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              High Volume Stocks
            </h2>
            <StockList stocks={highVolume} />
          </div>
        );
      case '52high':
        return (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Near 52 Week High
            </h2>
            <StockList stocks={week52High} />
          </div>
        );
      case '52low':
        return (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Near 52 Week Low
            </h2>
            <StockList stocks={week52Low} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Market Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Real-time market data and insights</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <a
                key={tab.id}
                href={`/market?tab=${tab.id}`}
                className={`
                  whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300'
                  }
                `}
              >
                {tab.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading market data...</p>
          </div>
        ) : (
          renderContent()
        )}
      </div>
    </div>
  );
};

export default Market;

