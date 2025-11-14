import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import QuarterlyResultsTicker from './components/QuarterlyResultsTicker';
import Home from './pages/Home';
import Watchlist from './pages/Watchlist';
import Stocks from './pages/Stocks';
import StockDetails from './pages/StockDetails';
import Market from './pages/Market';
import News from './pages/News';
import Screener from './pages/Screener';
import HotStocks from './pages/HotStocks';
import IPOs from './pages/IPOs';
import QuarterlyResults from './pages/QuarterlyResults';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

const AppContent = () => {
  const { isAuthenticated, user, login, logout } = useAuth();

  return (
    <div className="App min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Navbar isAuthenticated={isAuthenticated} user={user} onLogout={logout} />
      <QuarterlyResultsTicker />
      <div className="flex">
        <Sidebar isAuthenticated={isAuthenticated} />
        <main className="flex-1 md:ml-64">
          <Routes>
            <Route path="/" element={<Home isAuthenticated={isAuthenticated} />} />
            <Route path="/watchlist" element={<Watchlist isAuthenticated={isAuthenticated} />} />
            <Route path="/stocks" element={<Stocks isAuthenticated={isAuthenticated} />} />
            <Route path="/stocks/:symbol" element={<StockDetails isAuthenticated={isAuthenticated} />} />
            <Route path="/market" element={<Market isAuthenticated={isAuthenticated} />} />
            <Route path="/news" element={<News />} />
            <Route path="/screener" element={<Screener isAuthenticated={isAuthenticated} />} />
            <Route path="/hot-stocks" element={<HotStocks isAuthenticated={isAuthenticated} />} />
            <Route path="/ipos" element={<IPOs />} />
            <Route path="/quarterly-results" element={<QuarterlyResults />} />
            <Route path="/login" element={<Login onLogin={login} />} />
            <Route path="/register" element={<Register onLogin={login} />} />
            <Route path="/search" element={<Home isAuthenticated={isAuthenticated} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;

