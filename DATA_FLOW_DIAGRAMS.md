# 🔄 Data Flow Diagrams - Stock Yantra

Visual representations of how data flows through the application.

---

## 1. Application Initialization Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser Loads App                         │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  index.js renders <App />                                    │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  App.js: Wraps in Providers                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ <Router>                                             │   │
│  │   <ThemeProvider>                                    │   │
│  │     <AuthProvider>                                   │   │
│  │       <AppContent>                                   │   │
│  │         ├── Navbar                                   │   │
│  │         ├── Sidebar                                  │   │
│  │         └── Routes                                   │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┴──────────────────┐
        │                                     │
        ▼                                     ▼
┌──────────────────┐              ┌──────────────────┐
│ ThemeProvider    │              │ AuthProvider     │
│ - Check          │              │ - Check          │
│   localStorage   │              │   localStorage   │
│ - Check system   │              │ - Call           │
│   preference     │              │   /api/auth/me   │
│ - Set theme      │              │ - Set auth state │
└──────────────────┘              └──────────────────┘
        │                                     │
        └──────────────────┬──────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  App Renders with Initial State                              │
│  - Theme applied                                             │
│  - Auth state determined                                     │
│  - Routes ready                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. User Views Stock Details Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User clicks on Stock Card                                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  React Router Navigation                                     │
│  navigate('/stocks/RELIANCE')                                │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  StockDetails Component Mounts                               │
│  - useParams() extracts 'RELIANCE'                           │
│  - useEffect triggers on mount                               │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  fetchStockData() Function                                   │
│  - setIsLoading(true)                                        │
│  - Call stocksAPI.getBySymbol('RELIANCE')                    │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Axios Request                                               │
│  GET http://localhost:5000/api/stocks/RELIANCE               │
│  Headers: { Authorization: 'Bearer token' }                  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: routes/stocks.js                                   │
│  - Receives request                                          │
│  - Extracts symbol from params                               │
│  - Finds stock in mockStocks array                           │
│  - Returns JSON response                                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Response Received                                           │
│  {                                                           │
│    success: true,                                            │
│    data: { symbol: 'RELIANCE', price: 2456.75, ... }        │
│  }                                                           │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Frontend Updates State                                      │
│  - setStock(response.data.data)                              │
│  - generateMockHistory() for charts                          │
│  - setIsLoading(false)                                       │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Component Re-renders                                        │
│  - Displays stock information                                │
│  - Shows price charts                                        │
│  - Shows fundamentals                                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. User Adds Stock to Watchlist Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User clicks star icon on StockCard                          │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  StockCard: handleAddToWatchlist('RELIANCE')                 │
│  - Checks if user is authenticated                           │
│  - If not: alert + redirect to login                         │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Home/Stocks Component                                       │
│  handleAddToWatchlist('RELIANCE')                            │
│  - Calls watchlistAPI.add('RELIANCE')                        │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Axios Request                                               │
│  POST http://localhost:5000/api/watchlist                    │
│  Body: { symbol: 'RELIANCE' }                                │
│  Headers: { Authorization: 'Bearer token' }                  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: routes/watchlist.js                                │
│  - Receives request                                          │
│  - Extracts userId (mock: 'user-1')                          │
│  - Checks if already in watchlist                            │
│  - Adds to in-memory watchlists[userId]                      │
│  - Returns updated watchlist                                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Response Received                                           │
│  {                                                           │
│    success: true,                                            │
│    data: [{ symbol: 'RELIANCE', addedAt: Date }]            │
│  }                                                           │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Frontend Updates State                                      │
│  - fetchWatchlist() called                                   │
│  - Updates watchlist state                                   │
│  - StockCard re-renders with isInWatchlist=true              │
│  - Star icon becomes yellow                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. User Login Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User fills login form and submits                           │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Login Component: handleSubmit()                             │
│  - Prevents default form submission                          │
│  - Sets isLoading(true)                                      │
│  - Calls authAPI.login({ email, password })                  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Axios Request                                               │
│  POST http://localhost:5000/api/auth/login                   │
│  Body: { email: 'user@example.com', password: '123456' }     │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: routes/auth.js                                     │
│  - Receives credentials                                      │
│  - Validates (Phase 2: mock, Phase 3: real)                  │
│  - Generates JWT token                                       │
│  - Returns token + user data                                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Response Received                                           │
│  {                                                           │
│    success: true,                                            │
│    token: 'jwt-token-123',                                   │
│    user: { id: '1', name: 'John', email: '...' }            │
│  }                                                           │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Frontend: Store Token                                       │
│  - localStorage.setItem('token', token)                      │
│  - Call login(user) from AuthContext                         │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  AuthContext Updates                                         │
│  - setUser(userData)                                         │
│  - setIsAuthenticated(true)                                  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  All Components Re-render                                    │
│  - Navbar shows user name                                    │
│  - Watchlist becomes accessible                              │
│  - Protected routes work                                     │
│  - Navigate to home page                                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Search Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User types in SearchBar                                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  SearchBar: useState updates                                 │
│  - setQuery('RELI')                                          │
│  - Triggers useEffect                                        │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  useEffect: Debounced Search                                 │
│  - Waits 300ms (debounce)                                    │
│  - If query.length > 1: calls searchStocks()                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  searchStocks('RELI')                                        │
│  - setIsLoading(true)                                        │
│  - Calls stocksAPI.search('RELI')                            │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Axios Request                                               │
│  GET http://localhost:5000/api/stocks/search/RELI            │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: routes/stocks.js                                   │
│  - Receives query 'RELI'                                     │
│  - Filters mockStocks array                                  │
│  - Matches symbol or name containing 'RELI'                  │
│  - Returns filtered results                                  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Response Received                                           │
│  {                                                           │
│    success: true,                                            │
│    data: [{ symbol: 'RELIANCE', name: '...' }]              │
│  }                                                           │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  SearchBar Updates                                           │
│  - setResults(response.data.data)                            │
│  - setIsOpen(true) - shows dropdown                          │
│  - setIsLoading(false)                                       │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  User clicks result                                          │
│  - handleSelect(stock) called                                │
│  - Navigates to /stocks/RELIANCE                             │
│  - Closes dropdown                                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Dark Mode Toggle Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User clicks theme toggle button in Navbar                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Navbar: toggleTheme() called                                │
│  - Gets toggleTheme from useTheme() hook                     │
│  - Calls toggleTheme()                                       │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  ThemeContext: toggleTheme()                                 │
│  - setIsDarkMode(prev => !prev)                             │
│  - Updates state                                             │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  ThemeContext: useEffect                                     │
│  - Detects isDarkMode change                                 │
│  - Updates localStorage                                      │
│  - Adds/removes 'dark' class on <html> element               │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Tailwind CSS Applies Dark Mode                              │
│  - All components with dark: classes update                  │
│  - Smooth transition (transition-colors)                     │
│  - Entire app switches theme instantly                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 7. Component State Update Flow

```
┌─────────────────────────────────────────────────────────────┐
│  State Change Triggered                                      │
│  (API call, user action, etc.)                               │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  setState() Called                                           │
│  setStocks(newData)                                          │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  React Updates State                                         │
│  - Queues state update                                       │
│  - Schedules re-render                                       │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Component Re-renders                                        │
│  - Runs component function again                             │
│  - Uses new state values                                     │
│  - Calculates new JSX                                        │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  React Diffing                                               │
│  - Compares old vs new virtual DOM                           │
│  - Identifies changed elements                               │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  DOM Updates                                                 │
│  - Only updates changed elements                             │
│  - Browser repaints                                          │
│  - User sees updated UI                                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. Error Handling Flow

```
┌─────────────────────────────────────────────────────────────┐
│  API Call Fails                                              │
│  (Network error, 404, 500, etc.)                             │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Axios Throws Error                                          │
│  - Caught by try-catch block                                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Error Handling                                              │
│  - Log error to console                                      │
│  - Set error state (optional)                                │
│  - Show user-friendly message                                │
│  - Fallback to mock data (dev)                               │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  User Sees Error Message                                     │
│  - Error banner/alert                                        │
│  - Or fallback data displayed                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. Protected Route Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User navigates to /watchlist                                │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Watchlist Component Mounts                                  │
│  - useEffect runs on mount                                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Check Authentication                                        │
│  const { isAuthenticated } = useAuth();                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┴──────────────────┐
        │                                     │
        ▼                                     ▼
┌──────────────────┐              ┌──────────────────┐
│ Authenticated    │              │ Not Authenticated│
│ - Fetch          │              │ - navigate('/')  │
│   watchlist      │              │ - Return null    │
│ - Display data   │              │ - User sees      │
│                  │              │   login page     │
└──────────────────┘              └──────────────────┘
```

---

## 10. Complete Request-Response Cycle

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   Frontend   │         │    Backend   │         │   Database   │
│   (React)    │         │   (Express)  │         │  (MongoDB)   │
└──────┬───────┘         └──────┬───────┘         └──────┬───────┘
       │                        │                        │
       │ 1. User Action         │                        │
       │───────────────────────>│                        │
       │                        │                        │
       │ 2. API Call            │                        │
       │    (Axios)             │                        │
       │───────────────────────>│                        │
       │                        │                        │
       │                        │ 3. Route Handler      │
       │                        │───────────────────────>│
       │                        │                        │
       │                        │ 4. Query/Operation    │
       │                        │<───────────────────────│
       │                        │                        │
       │                        │ 5. Process Data       │
       │                        │                        │
       │ 6. JSON Response       │                        │
       │<───────────────────────│                        │
       │                        │                        │
       │ 7. Update State        │                        │
       │    setState(data)      │                        │
       │                        │                        │
       │ 8. Re-render           │                        │
       │    Component           │                        │
       │                        │                        │
```

---

These diagrams show the complete data flow through the Stock Yantra application. Use them to understand how different parts of the system interact!

