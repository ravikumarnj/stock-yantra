# ⚡ Quick Reference Guide - Stock Yantra

Quick lookup for common tasks and code snippets.

---

## 🚀 Quick Start Commands

```bash
# Backend
cd backend
npm install
npm run dev          # Start with auto-reload

# Frontend
cd frontend
npm install
npm start            # Start React app

# Both should run simultaneously
```

---

## 📍 Common Routes

### Frontend Routes
```javascript
/                    → Home page
/stocks              → All stocks listing
/stocks/:symbol      → Stock details (e.g., /stocks/RELIANCE)
/watchlist           → User's watchlist
/login               → Login page
/register            → Registration page
```

### Backend API Routes
```javascript
GET  /api/stocks                    → Get all stocks
GET  /api/stocks/:symbol            → Get stock by symbol
GET  /api/stocks/search/:query      → Search stocks

GET  /api/watchlist                 → Get user watchlist
POST /api/watchlist                 → Add to watchlist
DELETE /api/watchlist/:symbol       → Remove from watchlist

POST /api/auth/register             → Register user
POST /api/auth/login                → Login user
GET  /api/auth/me                   → Get current user

GET  /api/analysis/:symbol          → Get stock analysis
GET  /api/analysis/sentiment/:symbol → Get sentiment
```

---

## 🎣 React Hooks Quick Reference

### useState
```javascript
const [state, setState] = useState(initialValue);
setState(newValue);
```

### useEffect
```javascript
// Run on mount
useEffect(() => {
  fetchData();
}, []);

// Run when dependency changes
useEffect(() => {
  fetchData();
}, [dependency]);

// Cleanup
useEffect(() => {
  const timer = setInterval(() => {}, 1000);
  return () => clearInterval(timer);
}, []);
```

### useContext
```javascript
const { isAuthenticated, user } = useAuth();
const { isDarkMode, toggleTheme } = useTheme();
```

### useParams (React Router)
```javascript
const { symbol } = useParams(); // From /stocks/:symbol
```

### useNavigate (React Router)
```javascript
const navigate = useNavigate();
navigate('/stocks/RELIANCE');
navigate(-1); // Go back
```

---

## 🌐 API Call Patterns

### GET Request
```javascript
const response = await stocksAPI.getAll();
const data = response.data?.data || response.data;
```

### POST Request
```javascript
const response = await watchlistAPI.add('RELIANCE');
// Body sent automatically
```

### With Error Handling
```javascript
try {
  const response = await stocksAPI.getBySymbol(symbol);
  setStock(response.data?.data);
} catch (error) {
  console.error('Error:', error);
  // Handle error
}
```

---

## 🎨 Tailwind CSS Classes

### Common Patterns
```javascript
// Container
className="max-w-7xl mx-auto px-4"

// Card
className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6"

// Button
className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"

// Text
className="text-gray-800 dark:text-white"
className="text-sm text-gray-500 dark:text-gray-400"

// Grid
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"

// Flex
className="flex items-center justify-between"
```

---

## 🔐 Authentication Patterns

### Check if Authenticated
```javascript
const { isAuthenticated } = useAuth();
if (!isAuthenticated) {
  navigate('/login');
}
```

### Get Current User
```javascript
const { user } = useAuth();
console.log(user?.name); // "John Doe"
```

### Login User
```javascript
const { login } = useAuth();
const response = await authAPI.login(credentials);
localStorage.setItem('token', response.data.token);
login(response.data.user);
```

### Logout User
```javascript
const { logout } = useAuth();
logout(); // Clears token and user state
```

---

## 📦 Component Patterns

### Loading State
```javascript
const [isLoading, setIsLoading] = useState(false);

{isLoading ? (
  <div className="text-center py-12">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    <p className="mt-4 text-gray-500">Loading...</p>
  </div>
) : (
  <DataComponent />
)}
```

### Error State
```javascript
const [error, setError] = useState(null);

{error && (
  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
    {error}
  </div>
)}
```

### Empty State
```javascript
{items.length === 0 ? (
  <div className="text-center py-12">
    <p className="text-gray-500">No items found</p>
  </div>
) : (
  <ItemList items={items} />
)}
```

---

## 🗄️ MongoDB Queries (Phase 4)

### Find All
```javascript
const stocks = await Stock.find();
```

### Find One
```javascript
const stock = await Stock.findOne({ symbol: 'RELIANCE' });
```

### Create
```javascript
const user = await User.create({ name, email, password });
```

### Update
```javascript
await User.findByIdAndUpdate(userId, { name: 'New Name' });
```

### Delete
```javascript
await Watchlist.findOneAndDelete({ userId, symbol });
```

---

## 🎯 Common Tasks

### Add a New Page
1. Create component in `frontend/src/pages/NewPage.js`
2. Add route in `frontend/src/App.js`:
   ```javascript
   <Route path="/newpage" element={<NewPage />} />
   ```
3. Add link in `Sidebar.js` or `Navbar.js`

### Add a New API Endpoint
1. Add route in `backend/routes/stocks.js` (or appropriate file):
   ```javascript
   router.get('/newendpoint', async (req, res) => {
     // Handler logic
   });
   ```
2. Add function in `frontend/src/services/api.js`:
   ```javascript
   export const stocksAPI = {
     newEndpoint: () => api.get('/stocks/newendpoint'),
   };
   ```

### Add Dark Mode to Component
```javascript
// Background
className="bg-white dark:bg-gray-800"

// Text
className="text-gray-800 dark:text-white"

// Border
className="border-gray-200 dark:border-gray-700"
```

### Format Currency (INR)
```javascript
const price = 2456.75;
const formatted = `₹${price.toFixed(2)}`; // ₹2456.75
```

### Format Large Numbers
```javascript
const volume = 8523456;
const formatted = volume.toLocaleString(); // 8,523,456
```

---

## 🐛 Debugging Tips

### Check API Response
```javascript
const response = await stocksAPI.getAll();
console.log('Full response:', response);
console.log('Data:', response.data);
```

### Check Authentication State
```javascript
const { isAuthenticated, user } = useAuth();
console.log('Auth state:', { isAuthenticated, user });
```

### Check Token
```javascript
const token = localStorage.getItem('token');
console.log('Token:', token);
```

### Network Tab
- Open DevTools → Network tab
- See all API requests
- Check request/response headers
- Verify status codes

---

## 📝 File Locations

| What | Where |
|------|-------|
| Add new route | `frontend/src/App.js` |
| Add API function | `frontend/src/services/api.js` |
| Add backend route | `backend/routes/*.js` |
| Add component | `frontend/src/components/` |
| Add page | `frontend/src/pages/` |
| Environment variables | `.env` files |
| Global styles | `frontend/src/index.css` |
| Tailwind config | `frontend/tailwind.config.js` |

---

## 🔄 State Management Patterns

### Local State (Component)
```javascript
const [count, setCount] = useState(0);
```

### Global State (Context)
```javascript
// In context
const [theme, setTheme] = useState('light');

// In component
const { theme, setTheme } = useTheme();
```

### Props (Parent → Child)
```javascript
// Parent
<ChildComponent data={data} />

// Child
const ChildComponent = ({ data }) => { ... };
```

### Callbacks (Child → Parent)
```javascript
// Parent
<ChildComponent onAction={handleAction} />

// Child
<button onClick={() => onAction(value)}>Click</button>
```

---

## 🎨 Color Scheme

### Light Mode
- Background: `bg-gray-50`
- Cards: `bg-white`
- Text: `text-gray-800`
- Secondary: `text-gray-500`

### Dark Mode
- Background: `dark:bg-gray-900`
- Cards: `dark:bg-gray-800`
- Text: `dark:text-white`
- Secondary: `dark:text-gray-400`

### Accent Colors
- Primary: `bg-blue-600`
- Success: `text-green-600`
- Danger: `text-red-600`
- Warning: `text-yellow-500`

---

## 📚 Useful Resources

- [React Docs](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/docs/)
- [Axios](https://axios-http.com/)

---

**Keep this file handy for quick lookups!**

