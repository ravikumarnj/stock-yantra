const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Stock Yantra API is running!',
    version: '1.0.0',
      endpoints: {
        auth: '/api/auth',
        stocks: '/api/stocks',
        watchlist: '/api/watchlist',
        analysis: '/api/analysis',
        market: '/api/market',
        news: '/api/news',
        screener: '/api/screener',
        hotStocks: '/api/hot-stocks',
        ipo: '/api/ipo',
        quarterlyResults: '/api/quarterly-results'
      }
  });
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/stocks', require('./routes/stocks'));
app.use('/api/watchlist', require('./routes/watchlist'));
app.use('/api/analysis', require('./routes/analysis'));
app.use('/api/market', require('./routes/market'));
app.use('/api/news', require('./routes/news'));
app.use('/api/screener', require('./routes/screener'));
app.use('/api/hot-stocks', require('./routes/hotStocks'));
app.use('/api/ipo', require('./routes/ipo'));
app.use('/api/quarterly-results', require('./routes/quarterlyResults'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Connect to MongoDB (optional for Phase 1-2, required for Phase 3+)
const connectDB = async () => {
  try {
    if (process.env.MONGODB_URI && process.env.MONGODB_URI !== 'mongodb://localhost:27017/stockyantra') {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ MongoDB connected successfully');
    } else {
      // Try to connect to local MongoDB, but don't crash if it fails
      try {
        await mongoose.connect('mongodb://localhost:27017/stockyantra', {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        console.log('✅ MongoDB connected successfully');
      } catch (localError) {
        console.log('⚠️  MongoDB not running locally. Server will start without database.');
        console.log('💡 Tip: Install MongoDB or use MongoDB Atlas for Phase 3-4');
        console.log('   For now, you can continue with Phase 2 (UI development)');
      }
    }
  } catch (error) {
    console.log('⚠️  MongoDB connection failed:', error.message);
    console.log('💡 Server will continue without database (OK for Phase 1-2)');
  }
  
  // Start server regardless of MongoDB connection
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 API available at http://localhost:${PORT}`);
  });
};

connectDB();

module.exports = app;

