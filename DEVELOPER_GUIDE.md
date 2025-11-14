# 📚 Stock Yantra - Complete Developer Guide

A comprehensive guide explaining how the Stock Yantra project works, its architecture, routing, data flow, and everything a developer needs to know.

---

## 🏗️ Project Architecture

### Overview
Stock Yantra is a **MERN Stack** application (MongoDB, Express, React, Node.js) with the following architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  React Frontend (Port 3000)                          │   │
│  │  - React Router for navigation                       │   │
│  │  - Context API for state management                  │   │
│  │  - Axios for API calls                               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/REST API
┌─────────────────────────────────────────────────────────────┐
│                    SERVER (Node.js)                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Express Backend (Port 5000)                         │   │
│  │  - RESTful API endpoints                             │   │
│  │  - JWT Authentication                                │   │
│  │  - Route handlers                                    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕ Mongoose ODM
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  MongoDB (Local/Atlas)                               │   │
│  │  - User data                                         │   │
│  │  - Watchlists                                        │   │
│  │  - Stock data (cached)                               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure Explained

### Frontend Structure (`/frontend`)

```
frontend/
├── public/
│   └── index.html              # HTML entry point
├── src/
│   ├── index.js                # React entry point, renders App
│   ├── index.css               # Global styles + Tailwind imports
│   ├── App.js                  # Main app component with routing
│   ├── App.css                 # App-specific styles
│   │
│   ├── components/             # Reusable UI components
│   │   ├── Navbar.js           # Top navigation bar
│   │   ├── Sidebar.js          # Left sidebar navigation
│   │   ├── StockCard.js        # Individual stock display card
│   │   ├── StockList.js        # Grid of stock cards
│   │   ├── SearchBar.js        # Stock search with autocomplete
│   │   └── Chart.js            # Recharts wrapper component
│   │
│   ├── pages/                  # Full page components
│   │   ├── Home.js             # Dashboard/home page
│   │   ├── Stocks.js           # All stocks listing
│   │   ├── StockDetails.js     # Individual stock details
│   │   ├── Watchlist.js        # User's watchlist
│   │   ├── Login.js            # Login page
│   │   └── Register.js         # Registration page
│   │
│   ├── context/                # React Context providers
│   │   ├── AuthContext.js      # Authentication state
│   │   └── ThemeContext.js     # Dark/Light mode state
│   │
│   └── services/               # API communication layer
│       └── api.js              # Axios instance + API functions
│
├── package.json                # Dependencies and scripts
├── tailwind.config.js          # Tailwind CSS configuration
└── postcss.config.js           # PostCSS configuration
```

### Backend Structure (`/backend`)

```
backend/
├── server.js                   # Express app entry point
├── package.json                # Dependencies
│
├── config/
│   └── database.js             # MongoDB connection config
│
├── routes/                     # API route definitions
│   ├── auth.js                 # Authentication routes
│   ├── stocks.js               # Stock data routes
│   ├── watchlist.js            # Watchlist CRUD routes
│   └── analysis.js             # Stock analysis routes
│
├── controllers/                # Business logic (Phase 3+)
│   └── (to be implemented)
│
├── models/                     # Mongoose schemas (Phase 4+)
│   └── (to be implemented)
│
└── middleware/                 # Custom middleware (Phase 3+)
    └── (to be implemented)
```

---

## 🔄 How Everything Works Together

### 1. Application Initialization Flow

#### Frontend Startup (`frontend/src/index.js`)
```javascript
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Flow:**
1. `index.js` renders `<App />`
2. `App.js` wraps everything in providers:
   ```javascript
   <Router>              // React Router for navigation
     <ThemeProvider>     // Dark mode state
       <AuthProvider>    // Authentication state
         <AppContent />  // Main app content
       </AuthProvider>
     </ThemeProvider>
   </Router>
   ```

#### Backend Startup (`backend/server.js`)
```javascript
1. Load environment variables (dotenv)
2. Initialize Express app
3. Configure middleware (CORS, JSON parser)
4. Register API routes
5. Connect to MongoDB (optional)
6. Start HTTP server on port 5000
```

---

## 🛣️ Frontend Routing (React Router)

### Route Configuration (`App.js`)

```javascript
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/watchlist" element={<Watchlist />} />
  <Route path="/stocks" element={<Stocks />} />
  <Route path="/stocks/:symbol" element={<StockDetails />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/search" element={<Home />} />
</Routes>
```

### How Routing Works

1. **User clicks a link or navigates:**
   - `<Link to="/stocks">` or `navigate('/stocks')`
   - React Router updates the URL

2. **React Router matches the URL:**
   - Checks routes in order
   - Finds matching `<Route>` component
   - Renders the corresponding element

3. **Dynamic Routes:**
   - `/stocks/:symbol` - `:symbol` is a parameter
   - Access via `useParams()` hook:
     ```javascript
     const { symbol } = useParams(); // Gets "RELIANCE" from /stocks/RELIANCE
     ```

### Route Examples

| URL | Component | Description |
|-----|-----------|-------------|
| `/` | `Home` | Dashboard with trending stocks |
| `/stocks` | `Stocks` | All stocks listing |
| `/stocks/RELIANCE` | `StockDetails` | Details for RELIANCE stock |
| `/watchlist` | `Watchlist` | User's saved stocks |
| `/login` | `Login` | Login form |
| `/register` | `Register` | Registration form |

---

## 🔐 State Management (React Context)

### Authentication Context (`AuthContext.js`)

**Purpose:** Manages user authentication state globally

**State:**
```javascript
{
  user: null | { id, name, email },
  isAuthenticated: boolean,
  isLoading: boolean
}
```

**Methods:**
- `login(userData)` - Sets user and authentication state
- `logout()` - Clears user and token
- `checkAuth()` - Validates token on app load

**How it works:**
1. On app load, `checkAuth()` runs
2. Checks `localStorage` for token
3. If token exists, calls `/api/auth/me` to validate
4. Updates state based on response

**Usage in components:**
```javascript
const { isAuthenticated, user, login, logout } = useAuth();
```

### Theme Context (`ThemeContext.js`)

**Purpose:** Manages dark/light mode state

**State:**
```javascript
{
  isDarkMode: boolean
}
```

**Methods:**
- `toggleTheme()` - Switches between dark/light mode

**How it works:**
1. Checks `localStorage` for saved theme
2. Falls back to system preference
3. Adds/removes `dark` class on `<html>` element
4. Tailwind CSS applies dark mode styles

---

## 🌐 API Communication Layer

### API Service (`services/api.js`)

**Purpose:** Centralized HTTP client for backend communication

**Axios Instance:**
```javascript
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});
```

**Request Interceptor:**
- Automatically adds JWT token to all requests:
  ```javascript
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  ```

**API Functions:**
```javascript
// Auth
authAPI.register(userData)
authAPI.login(credentials)
authAPI.getCurrentUser()

// Stocks
stocksAPI.getAll()
stocksAPI.getBySymbol(symbol)
stocksAPI.search(query)

// Watchlist
watchlistAPI.get()
watchlistAPI.add(symbol)
watchlistAPI.remove(symbol)

// Analysis
analysisAPI.getAnalysis(symbol)
analysisAPI.getSentiment(symbol)
```

---

## 🔌 Backend API Routes

### Route Structure

All API routes are prefixed with `/api`:

```
/api/auth/*          - Authentication endpoints
/api/stocks/*        - Stock data endpoints
/api/watchlist/*     - Watchlist management
/api/analysis/*      - Stock analysis endpoints
```

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |

**Request/Response Examples:**

**Register:**
```javascript
// Request
POST /api/auth/register
Body: { name: "John", email: "john@example.com", password: "123456" }

// Response
{
  success: true,
  token: "jwt-token-here",
  user: { id: "1", name: "John", email: "john@example.com" }
}
```

**Login:**
```javascript
// Request
POST /api/auth/login
Body: { email: "john@example.com", password: "123456" }

// Response
{
  success: true,
  token: "jwt-token-here",
  user: { id: "1", name: "John", email: "john@example.com" }
}
```

### Stock Routes (`/api/stocks`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/stocks` | Get all stocks | No |
| GET | `/api/stocks/:symbol` | Get stock by symbol | No |
| GET | `/api/stocks/search/:query` | Search stocks | No |

**Response Format:**
```javascript
{
  success: true,
  data: [
    {
      symbol: "RELIANCE",
      name: "Reliance Industries Ltd",
      price: 2456.75,
      change: 32.50,
      changePercent: 1.34,
      volume: 8523456,
      marketCap: "16.6L Cr",
      peRatio: 28.2,
      // ... more fields
    }
  ]
}
```

### Watchlist Routes (`/api/watchlist`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/watchlist` | Get user's watchlist | Yes |
| POST | `/api/watchlist` | Add stock to watchlist | Yes |
| DELETE | `/api/watchlist/:symbol` | Remove from watchlist | Yes |

**Request/Response:**
```javascript
// Add to watchlist
POST /api/watchlist
Body: { symbol: "RELIANCE" }
Headers: { Authorization: "Bearer token" }

// Response
{
  success: true,
  data: [{ symbol: "RELIANCE", addedAt: "2024-01-01" }]
}
```

### Analysis Routes (`/api/analysis`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/analysis/:symbol` | Get stock analysis | No |
| GET | `/api/analysis/sentiment/:symbol` | Get sentiment | No |

---

## 📊 Data Flow Examples

### Example 1: User Views Stock Details

```
1. User clicks on RELIANCE stock card
   ↓
2. React Router navigates to /stocks/RELIANCE
   ↓
3. StockDetails component mounts
   ↓
4. useEffect triggers fetchStockData()
   ↓
5. Calls stocksAPI.getBySymbol('RELIANCE')
   ↓
6. Axios sends GET /api/stocks/RELIANCE
   ↓
7. Backend route handler (routes/stocks.js) processes request
   ↓
8. Returns stock data
   ↓
9. Frontend receives response and updates state
   ↓
10. Component re-renders with stock data
```

### Example 2: User Adds Stock to Watchlist

```
1. User clicks star icon on stock card
   ↓
2. handleAddToWatchlist('RELIANCE') called
   ↓
3. Checks if user is authenticated
   ↓
4. Calls watchlistAPI.add('RELIANCE')
   ↓
5. Axios sends POST /api/watchlist
   Body: { symbol: "RELIANCE" }
   Headers: { Authorization: "Bearer token" }
   ↓
6. Backend route handler (routes/watchlist.js) processes
   ↓
7. Validates token (future: JWT middleware)
   ↓
8. Adds to in-memory watchlist (Phase 2) or MongoDB (Phase 4)
   ↓
9. Returns updated watchlist
   ↓
10. Frontend updates local state
   ↓
11. UI updates (star icon becomes yellow)
```

### Example 3: User Logs In

```
1. User fills login form and submits
   ↓
2. Login component calls authAPI.login(credentials)
   ↓
3. Axios sends POST /api/auth/login
   Body: { email, password }
   ↓
4. Backend route handler (routes/auth.js) processes
   ↓
5. Validates credentials (Phase 2: mock, Phase 3: real)
   ↓
6. Returns JWT token and user data
   ↓
7. Frontend stores token in localStorage
   ↓
8. Calls login(userData) from AuthContext
   ↓
9. AuthContext updates global state
   ↓
10. All components re-render with new auth state
   ↓
11. Navbar shows user name, watchlist becomes accessible
```

---

## 🎨 Component Architecture

### Component Hierarchy

```
App
├── ThemeProvider (Context)
│   └── AuthProvider (Context)
│       └── AppContent
│           ├── Navbar
│           │   └── Theme Toggle Button
│           ├── Sidebar
│           │   └── Navigation Links
│           └── Main Content (Routes)
│               ├── Home
│               │   ├── SearchBar
│               │   └── StockList
│               │       └── StockCard (multiple)
│               ├── Stocks
│               │   ├── SearchBar
│               │   └── StockList
│               ├── StockDetails
│               │   ├── Chart (price history)
│               │   ├── Chart (volume)
│               │   └── Analysis Section
│               ├── Watchlist
│               │   └── StockList
│               ├── Login
│               └── Register
```

### Component Communication

**Props Down:**
- Parent → Child: Data passed via props
- Example: `<StockCard stock={stockData} />`

**Events Up:**
- Child → Parent: Callback functions
- Example: `<StockCard onAddToWatchlist={handleAdd} />`

**Context:**
- Global state: Auth, Theme
- Any component can access via hooks
- Example: `const { isAuthenticated } = useAuth();`

---

## 🔒 Authentication Flow

### Current Implementation (Phase 2 - Mock)

1. **Registration:**
   - User submits form → `authAPI.register()`
   - Backend returns mock token
   - Token stored in `localStorage`
   - AuthContext updates state

2. **Login:**
   - User submits form → `authAPI.login()`
   - Backend returns mock token
   - Token stored in `localStorage`
   - AuthContext updates state

3. **Protected Routes:**
   - Components check `isAuthenticated`
   - Redirect to login if not authenticated
   - Example: `Watchlist` component

4. **API Requests:**
   - Axios interceptor adds token to headers
   - Backend validates token (Phase 3: JWT verification)

### Future Implementation (Phase 3)

- Real JWT token generation
- Password hashing with bcrypt
- Token expiration handling
- Protected route middleware
- Refresh token mechanism

---

## 🎯 Key Concepts Explained

### 1. React Hooks Used

**useState:**
```javascript
const [stocks, setStocks] = useState([]);
// Manages component-level state
```

**useEffect:**
```javascript
useEffect(() => {
  fetchStocks();
}, [isAuthenticated]);
// Runs on mount and when dependencies change
```

**useContext:**
```javascript
const { isAuthenticated } = useAuth();
// Accesses global context state
```

**useParams:**
```javascript
const { symbol } = useParams();
// Gets URL parameters from React Router
```

**useNavigate:**
```javascript
const navigate = useNavigate();
navigate('/stocks/RELIANCE');
// Programmatic navigation
```

### 2. Async/Await Pattern

**Frontend API Calls:**
```javascript
const fetchStocks = async () => {
  try {
    setIsLoading(true);
    const response = await stocksAPI.getAll();
    setStocks(response.data?.data || []);
  } catch (error) {
    console.error('Error:', error);
    // Handle error (show message, fallback data)
  } finally {
    setIsLoading(false);
  }
};
```

**Backend Route Handlers:**
```javascript
router.get('/', async (req, res) => {
  try {
    const stocks = await getStocksFromDB();
    res.json({ success: true, data: stocks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
```

### 3. Error Handling

**Frontend:**
- Try-catch blocks around API calls
- Error states in components
- User-friendly error messages
- Fallback to mock data in development

**Backend:**
- Try-catch in route handlers
- Error middleware for global handling
- Consistent error response format:
  ```javascript
  { success: false, message: "Error description" }
  ```

### 4. Loading States

**Pattern:**
```javascript
const [isLoading, setIsLoading] = useState(false);

// In component
{isLoading ? (
  <Spinner />
) : (
  <DataDisplay />
)}
```

---

## 🗄️ Database Schema (Phase 4)

### Planned Models

**User Model:**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date
}
```

**Watchlist Model:**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  stocks: [{
    symbol: String,
    addedAt: Date
  }]
}
```

**Stock Model (Cache):**
```javascript
{
  _id: ObjectId,
  symbol: String (unique),
  name: String,
  price: Number,
  lastUpdated: Date
}
```

---

## 🔧 Development Workflow

### Starting the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm install          # First time only
npm run dev          # Starts with nodemon (auto-reload)
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install          # First time only
npm start            # Starts React dev server
```

### Making Changes

1. **Frontend Changes:**
   - Edit files in `frontend/src/`
   - React hot-reloads automatically
   - Browser updates instantly

2. **Backend Changes:**
   - Edit files in `backend/`
   - Nodemon restarts server automatically
   - API changes take effect immediately

### Testing API Endpoints

**Using Browser:**
- Visit `http://localhost:5000/api/stocks`
- See JSON response

**Using Postman/Thunder Client:**
- Create requests to test endpoints
- Add headers for authenticated routes

**Using curl:**
```bash
curl http://localhost:5000/api/stocks
```

---

## 📝 Environment Variables

### Frontend (`.env`)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Stock Yantra
```

### Backend (`.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stockyantra
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

---

## 🎨 Styling System

### Tailwind CSS

**How it works:**
- Utility-first CSS framework
- Classes like `bg-blue-500`, `text-white`
- Dark mode: `dark:bg-gray-800`

**Configuration:**
- `tailwind.config.js` - Custom colors, dark mode
- `index.css` - Tailwind directives

**Example:**
```jsx
<div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
  Content
</div>
```

---

## 🚀 Deployment Considerations

### Frontend Build
```bash
cd frontend
npm run build
# Creates optimized production build in /build folder
```

### Backend Production
- Set `NODE_ENV=production`
- Use process manager (PM2)
- Configure proper CORS origins
- Use environment variables for secrets

---

## 🐛 Common Issues & Solutions

### CORS Errors
**Problem:** Frontend can't call backend API
**Solution:** Check `FRONTEND_URL` in backend `.env`

### 404 on API Routes
**Problem:** Routes not found
**Solution:** Ensure routes are registered in `server.js`

### Authentication Not Working
**Problem:** Token not being sent
**Solution:** Check localStorage has token, verify interceptor

### Dark Mode Not Working
**Problem:** Styles not applying
**Solution:** Check `darkMode: 'class'` in tailwind.config.js

---

## 📚 Key Files to Understand

### Must-Read Files:
1. `frontend/src/App.js` - Routing and app structure
2. `frontend/src/services/api.js` - API communication
3. `frontend/src/context/AuthContext.js` - Auth state
4. `backend/server.js` - Server setup and routes
5. `backend/routes/stocks.js` - Example route implementation

### Important Concepts:
- React Router for navigation
- Context API for global state
- Axios for HTTP requests
- Express middleware
- RESTful API design

---

## 🔮 Future Enhancements (Phases 3-5)

- **Phase 3:** Real authentication, JWT, protected routes
- **Phase 4:** MongoDB integration, persistent data
- **Phase 5:** ML service for sentiment analysis

---

## 💡 Tips for Developers

1. **Always check browser console** for errors
2. **Use React DevTools** to inspect component state
3. **Check Network tab** to see API calls
4. **Read error messages** - they're usually helpful
5. **Start with mock data** before connecting real APIs
6. **Test components in isolation** when possible

---

This guide covers the core architecture and flow of Stock Yantra. For specific implementation details, refer to the individual files and their comments.

