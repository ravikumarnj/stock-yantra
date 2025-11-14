# Stock Yantra - Project Structure

## 📁 Complete Folder Structure

```
Stock-yantra mern/
│
├── frontend/                    # React Frontend Application
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── components/         # Reusable React components (Phase 2)
│   │   │   ├── Navbar.js
│   │   │   ├── Sidebar.js
│   │   │   ├── StockCard.js
│   │   │   └── Chart.js
│   │   ├── pages/              # Page components (Phase 2)
│   │   │   ├── Home.js
│   │   │   ├── Watchlist.js
│   │   │   ├── StockDetails.js
│   │   │   ├── Login.js
│   │   │   └── Register.js
│   │   ├── services/           # API service functions
│   │   │   └── api.js
│   │   ├── context/            # React Context (auth, etc.)
│   │   │   └── AuthContext.js
│   │   ├── utils/              # Utility functions
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/                     # Express.js Backend API
│   ├── config/
│   │   └── database.js         # MongoDB connection
│   ├── controllers/            # Business logic (Phase 3)
│   │   ├── authController.js
│   │   ├── stockController.js
│   │   ├── watchlistController.js
│   │   └── analysisController.js
│   ├── middleware/             # Custom middleware (Phase 3)
│   │   ├── auth.js             # JWT authentication
│   │   └── errorHandler.js
│   ├── models/                 # Mongoose schemas (Phase 4)
│   │   ├── User.js
│   │   ├── Watchlist.js
│   │   └── Stock.js
│   ├── routes/                 # API routes (Phase 3)
│   │   ├── auth.js
│   │   ├── stocks.js
│   │   ├── watchlist.js
│   │   └── analysis.js
│   ├── utils/                  # Utility functions
│   │   └── stockData.js        # Stock data fetching
│   ├── server.js               # Main server file
│   ├── package.json
│   └── .env                    # Environment variables (create from .env.example)
│
├── ml_service/                 # Python ML Microservice (Phase 5)
│   ├── models/                 # Trained models
│   ├── notebooks/              # Jupyter notebooks for training
│   ├── app.py                  # Flask/FastAPI application
│   ├── requirements.txt
│   └── .env                    # ML service config
│
├── .gitignore
├── README.md
└── PROJECT_STRUCTURE.md        # This file

```

## 🗂️ Directory Explanations

### Frontend (`/frontend`)
- **components/**: Reusable UI components (Navbar, Sidebar, StockCard, Charts)
- **pages/**: Full page components (Home, Watchlist, StockDetails, Auth pages)
- **services/**: API communication layer
- **context/**: React Context for global state (authentication, theme)
- **utils/**: Helper functions and utilities

### Backend (`/backend`)
- **config/**: Configuration files (database, JWT, etc.)
- **controllers/**: Request handlers with business logic
- **middleware/**: Custom Express middleware (auth, validation, error handling)
- **models/**: Mongoose schemas for MongoDB
- **routes/**: API endpoint definitions
- **utils/**: Helper functions (stock data fetching, calculations)

### ML Service (`/ml_service`)
- **models/**: Saved ML models
- **notebooks/**: Jupyter notebooks for model training and experimentation
- **app.py**: Flask/FastAPI server for sentiment analysis

## 🔄 Data Flow

1. **User Request** → Frontend (React)
2. **API Call** → Backend (Express)
3. **Database Query** → MongoDB
4. **External API** → Yahoo Finance / Alpha Vantage
5. **ML Analysis** → ML Service (Python)
6. **Response** → Backend → Frontend → User

## 📝 File Naming Conventions

- **Components**: PascalCase (e.g., `StockCard.js`)
- **Utilities**: camelCase (e.g., `formatPrice.js`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_ENDPOINTS.js`)
- **Routes**: lowercase (e.g., `stocks.js`)
- **Models**: PascalCase (e.g., `User.js`)

