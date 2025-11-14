# Stock Yantra - AI-Powered Stock Analysis Platform

An intelligent stock analysis platform built with MERN stack (MongoDB, Express, React, Node.js) that provides real-time stock data, watchlist management, sentiment analysis, and AI-powered insights.

## 🚀 Features

- **Real-time Stock Data**: Fetch live stock prices and market data
- **Watchlist Management**: Add/remove favorite stocks
- **AI Sentiment Analysis**: Analyze news headlines and social media sentiment
- **Interactive Charts**: Visualize stock trends and sentiment over time
- **User Authentication**: Secure JWT-based authentication
- **Responsive Design**: Works seamlessly on desktop and mobile

## 📁 Project Structure

```
Stock-yantra mern/
├── frontend/          # React application
├── backend/           # Express.js API server
├── ml_service/        # ML microservice for sentiment analysis
└── README.md
```

## 🛠️ Tech Stack

### Frontend
- React 18+
- Tailwind CSS
- Recharts (for data visualization)
- Axios (for API calls)

### Backend
- Node.js
- Express.js
- MongoDB (with Mongoose)
- JWT (for authentication)
- Yahoo Finance API / Alpha Vantage

### ML Service
- Python (Flask/FastAPI)
- Transformers (Hugging Face)
- Sentiment Analysis Models

## 🚦 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- Python 3.8+ (for ML service)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Stock-yantra-mern
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your MongoDB URI and API keys
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```

4. **ML Service Setup** (Optional for Phase 5)
   ```bash
   cd ml_service
   pip install -r requirements.txt
   python app.py
   ```

## 📝 Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stockyantra
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=7d
YAHOO_FINANCE_API_KEY=your-api-key
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 🧩 Development Phases

- ✅ **Phase 1**: Project Setup & Planning
- ⏳ **Phase 2**: UI/UX Design Integration
- ⏳ **Phase 3**: Backend API Development
- ⏳ **Phase 4**: Database & Persistence Layer
- ⏳ **Phase 5**: Analytics & AI Integration

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Stocks
- `GET /api/stocks` - Get all stocks
- `GET /api/stocks/:symbol` - Get stock by symbol
- `GET /api/stocks/search/:query` - Search stocks

### Watchlist
- `GET /api/watchlist` - Get user watchlist
- `POST /api/watchlist` - Add stock to watchlist
- `DELETE /api/watchlist/:symbol` - Remove stock from watchlist

### Analysis
- `GET /api/analysis/:symbol` - Get AI analysis for stock
- `GET /api/analysis/sentiment/:symbol` - Get sentiment analysis

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Yahoo Finance API for stock data
- Hugging Face for ML models
- Recharts for data visualization

