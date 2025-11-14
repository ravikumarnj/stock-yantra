# ⚡ Quick Start Guide

Get Stock Yantra running in 5 minutes!

## 🚀 Fast Setup

### 1. Backend (Terminal 1)
```bash
cd backend
npm install
# Create .env file (copy from SETUP_GUIDE.md)
npm run dev
```

### 2. Frontend (Terminal 2)
```bash
cd frontend
npm install
# Create .env file (copy from SETUP_GUIDE.md)
npm start
```

### 3. Verify
- Backend: http://localhost:5000
- Frontend: http://localhost:3000

## 📝 Environment Files

### `backend/.env`
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stockyantra
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

### `frontend/.env`
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📚 Full Documentation

- **SETUP_GUIDE.md** - Detailed setup instructions
- **PHASES_ROADMAP.md** - Complete development roadmap
- **PROJECT_STRUCTURE.md** - Folder structure explanation
- **README.md** - Project overview

## ✅ Phase 1 Complete!

Your project foundation is ready. Next steps:
1. Set up environment variables
2. Install dependencies
3. Start development servers
4. Move to Phase 2: UI/UX Design

