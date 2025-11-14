# 🚀 Stock Yantra - Setup Guide

Complete step-by-step guide to get your Stock Yantra project up and running.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (local or MongoDB Atlas account) - [Download](https://www.mongodb.com/try/download/community) or [Atlas](https://www.mongodb.com/cloud/atlas)
- **Git** - [Download](https://git-scm.com/)
- **Python 3.8+** (for ML service in Phase 5) - [Download](https://www.python.org/)

## Step 1: Clone and Navigate

```bash
# If you have a git repository
git clone <your-repo-url>
cd Stock-yantra-mern

# Or if starting fresh, you're already in the right directory
```

## Step 2: Backend Setup

### 2.1 Install Dependencies

```bash
cd backend
npm install
```

### 2.2 Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
# On Windows (PowerShell)
New-Item -Path .env -ItemType File

# On Mac/Linux
touch .env
```

Add the following content to `backend/.env`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/stockyantra
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/stockyantra

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRE=7d

# API Keys (Get these from respective services)
YAHOO_FINANCE_API_KEY=your-yahoo-finance-api-key
ALPHA_VANTAGE_API_KEY=your-alpha-vantage-api-key

# ML Service (for Phase 5)
ML_SERVICE_URL=http://localhost:5001

# CORS
FRONTEND_URL=http://localhost:3000
```

### 2.3 Start MongoDB

**Option A: Local MongoDB**
```bash
# Windows
net start MongoDB

# Mac (if installed via Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string
4. Update `MONGODB_URI` in `.env`

### 2.4 Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
📊 Environment: development
```

## Step 3: Frontend Setup

### 3.1 Install Dependencies

Open a new terminal window:

```bash
cd frontend
npm install
```

### 3.2 Configure Environment Variables

Create a `.env` file in the `frontend/` directory:

```bash
# Windows (PowerShell)
New-Item -Path .env -ItemType File

# Mac/Linux
touch .env
```

Add the following content to `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Stock Yantra
```

### 3.3 Start Frontend Development Server

```bash
npm start
```

The React app will open automatically at `http://localhost:3000`

## Step 4: Verify Installation

1. **Backend**: Visit `http://localhost:5000` - You should see:
   ```json
   {
     "message": "Stock Yantra API is running!",
     "version": "1.0.0",
     ...
   }
   ```

2. **Frontend**: Visit `http://localhost:3000` - You should see the Stock Yantra welcome page

## Step 5: ML Service Setup (Phase 5 - Optional for now)

```bash
cd ml_service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
# Windows:
New-Item -Path .env -ItemType File
# Mac/Linux:
touch .env

# Add to .env:
# PORT=5001
# FLASK_ENV=development
# MODEL_NAME=cardiffnlp/twitter-roberta-base-sentiment-latest
# BACKEND_URL=http://localhost:5000

# Run ML service
python app.py
```

## 🎯 Quick Start Commands

### Start Everything (3 terminals)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

**Terminal 3 - ML Service (Phase 5):**
```bash
cd ml_service
source venv/bin/activate  # or venv\Scripts\activate on Windows
python app.py
```

## 🔑 Getting API Keys

### Yahoo Finance API
- Visit [Yahoo Finance API](https://www.yahoofinanceapi.com/) or use yfinance library
- Alternative: Use [Alpha Vantage](https://www.alphavantage.co/support/#api-key) (free tier available)

### Alpha Vantage (Alternative)
1. Go to [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Sign up for free API key
3. Add to `backend/.env` as `ALPHA_VANTAGE_API_KEY`

## 🐛 Troubleshooting

### MongoDB Connection Error
- **Issue**: `MongoServerError: connect ECONNREFUSED`
- **Solution**: 
  - Ensure MongoDB is running: `mongod --version`
  - Check if port 27017 is available
  - Verify `MONGODB_URI` in `.env` is correct

### Port Already in Use
- **Issue**: `Error: listen EADDRINUSE: address already in use :::5000`
- **Solution**: 
  - Change `PORT` in `backend/.env` to another port (e.g., 5001)
  - Or kill the process using the port

### Frontend Can't Connect to Backend
- **Issue**: CORS errors or connection refused
- **Solution**:
  - Verify backend is running on correct port
  - Check `REACT_APP_API_URL` in `frontend/.env`
  - Ensure `FRONTEND_URL` in `backend/.env` matches frontend URL

### npm install Errors
- **Issue**: Dependency installation fails
- **Solution**:
  - Clear cache: `npm cache clean --force`
  - Delete `node_modules` and `package-lock.json`
  - Run `npm install` again

## ✅ Next Steps

Once setup is complete, you're ready for:
- **Phase 2**: UI/UX Design Integration
- **Phase 3**: Backend API Development
- **Phase 4**: Database & Persistence Layer
- **Phase 5**: Analytics & AI Integration

Check the main `README.md` for detailed phase information.

