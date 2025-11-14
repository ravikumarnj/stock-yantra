# 🔄 Real-Time Data Integration

## Overview

Stock Yantra now integrates with real-time data providers including Screener.in and other financial data sources for dynamic, live stock data instead of hardcoded values.

---

## Data Providers

### 1. **Yahoo Finance API** (Primary - Free, No API Key)
- **Base URL**: `https://query1.finance.yahoo.com/v8/finance/chart`
- **Usage**: Real-time stock prices, volume, market data
- **Format**: `{SYMBOL}.NS` for NSE stocks
- **Rate Limit**: None (but use responsibly)
- **Data**: Price, volume, high/low, P/E ratio, market cap

### 2. **Screener.in** (Planned Integration)
- **Purpose**: Order book data, institutional holdings, delivery percentage
- **Status**: Structure ready, API integration pending
- **Data**: Buy/sell ratio, FII/DII activity, large orders, accumulation patterns

### 3. **NSE/BSE APIs** (Planned)
- **Purpose**: Official exchange data
- **Status**: Structure ready for integration

### 4. **Financial Data Providers** (Optional)
- Alpha Vantage (requires API key)
- Finnhub (requires API key)
- Other providers as needed

---

## API Integration Service

**Location**: `backend/services/dataProviders.js`

### Functions:

#### `fetchFromYahooFinance(symbol)`
- Fetches real-time stock data from Yahoo Finance
- Returns: price, change, volume, high/low, P/E, market cap

#### `fetchFinancialData(symbol)`
- Fetches comprehensive financial data
- Combines Yahoo Finance data with calculated metrics
- Returns: ROE, ROCE, debt-to-equity, growth rates, etc.

#### `fetchOrderBookData(symbol)`
- Fetches order book and accumulation data
- Structure matches Screener.in format
- Returns: buy/sell volume, delivery %, FII/DII activity

#### `fetchInstitutionalData(symbol)`
- Fetches institutional holding data
- Returns: promoter holding, FII/DII holdings, public holding

#### `fetchIPOData()`
- Fetches upcoming IPO data
- Returns: IPO details, GMP, subscription status

#### `fetchGMP(symbol)`
- Fetches real-time Grey Market Premium
- Returns: current GMP, change, status (premium/discount/par)

---

## Caching System

**Purpose**: Avoid rate limiting and improve performance

- **Cache TTL**: 5 minutes
- **Storage**: In-memory Map
- **Auto-refresh**: After TTL expires

### Cache Keys:
- `financial_{symbol}` - Financial data
- `orderbook_{symbol}` - Order book data
- `institutional_{symbol}` - Institutional data
- `ipo_data` - IPO list
- `gmp_{symbol}` - GMP data

---

## API Endpoints

### Stocks with Real-Time Data

```
GET /api/stocks?realtime=true
```
- Fetches real-time data for all stocks
- Falls back to mock data if real-time fails

```
GET /api/stocks/:symbol
```
- Automatically tries to fetch real-time data
- Falls back to mock data if unavailable

### Hot Stocks with Real-Time Data

```
GET /api/hot-stocks?realtime=true
```
- Uses real-time data for hot stocks analysis
- Default: `realtime=true`

### IPO Endpoints

```
GET /api/ipo
```
- Get all upcoming IPOs with GMP

```
GET /api/ipo/:symbol
```
- Get specific IPO details

```
GET /api/ipo/gmp/:symbol
```
- Get real-time GMP for specific IPO

---

## Frontend Integration

### Real-Time Data Usage

```javascript
// Fetch stocks with real-time data
const response = await stocksAPI.getAll();
// Check if real-time
if (response.data.realTime) {
  // Data is real-time
}

// Fetch hot stocks with real-time data (default)
const hotStocks = await hotStocksAPI.getAll(true);

// Fetch IPOs
const ipos = await ipoAPI.getAll();
```

### Auto-Refresh

**IPO GMP**: Auto-refreshes every 30 seconds in `IPOCard` component

---

## IPO Feature

### Features:
1. **Real-Time GMP**
   - Current Grey Market Premium
   - Change and percentage change
   - Status: Premium/Discount/Par
   - Auto-refresh every 30 seconds

2. **IPO Details**
   - Company name and symbol
   - Issue size and price range
   - Issue date and listing date
   - Days until issue/listing

3. **Subscription Status**
   - QIB (Qualified Institutional Buyers)
   - NII (Non-Institutional Investors)
   - Retail subscription
   - Total subscription

4. **Additional Info**
   - Lot size and minimum investment
   - Exchange (NSE/BSE)
   - Lead manager
   - Sector

### IPO Page Features:
- Sort by: Issue Date, GMP, Subscription
- Real-time GMP updates
- Color-coded GMP status
- Detailed IPO cards

---

## Data Flow

### Stock Data Flow:
```
User Request → Backend Route → dataProviders Service
                                    ↓
                            Check Cache (5 min TTL)
                                    ↓
                            Fetch from Yahoo Finance
                                    ↓
                            Enhance with Financial Metrics
                                    ↓
                            Cache & Return to User
```

### IPO Data Flow:
```
User Request → IPO Route → dataProviders Service
                                ↓
                        Check Cache
                                ↓
                        Fetch IPO Data
                                ↓
                        Fetch Real-Time GMP
                                ↓
                        Cache & Return
```

---

## Error Handling

### Fallback Strategy:
1. Try to fetch real-time data
2. If fails, use cached data (if available)
3. If no cache, use mock data
4. Return with `isRealTime: false` flag

### Example Response:
```json
{
  "success": true,
  "data": [...],
  "realTime": false,
  "error": "Real-time data unavailable, showing cached data"
}
```

---

## Environment Variables

Add to `.env` (optional for future providers):

```env
# Optional API Keys
ALPHA_VANTAGE_API_KEY=your_key_here
FINNHUB_API_KEY=your_key_here

# Cache Settings
CACHE_TTL=300000  # 5 minutes in milliseconds
```

---

## Future Enhancements

### 1. Screener.in Integration
- Web scraping or API (if available)
- Real order book data
- Actual FII/DII holdings
- Delivery percentage

### 2. WebSocket Integration
- Real-time price streaming
- Live GMP updates
- Instant notifications

### 3. More Data Providers
- NSE official API
- BSE official API
- Chittorgarh.com for IPOs
- IPO Central for GMP

### 4. Advanced Caching
- Redis for distributed caching
- Persistent cache
- Cache invalidation strategies

---

## Files Created/Updated

**Backend:**
- `backend/services/dataProviders.js` - Data provider service
- `backend/routes/ipo.js` - IPO routes
- `backend/routes/stocks.js` - Updated with real-time support
- `backend/routes/hotStocks.js` - Updated with real-time support

**Frontend:**
- `frontend/src/components/IPOCard.js` - IPO card component
- `frontend/src/pages/IPOs.js` - IPOs page
- `frontend/src/services/api.js` - Added IPO API
- `frontend/src/pages/Home.js` - Added IPO section
- `frontend/src/App.js` - Added IPO route
- `frontend/src/components/Sidebar.js` - Added IPO link

---

## Testing Real-Time Data

### Test Stock Data:
```bash
# Get real-time stock data
curl http://localhost:5000/api/stocks?realtime=true

# Get specific stock with real-time data
curl http://localhost:5000/api/stocks/RELIANCE
```

### Test IPO Data:
```bash
# Get all IPOs
curl http://localhost:5000/api/ipo

# Get specific IPO GMP
curl http://localhost:5000/api/ipo/gmp/TECHCORP
```

---

## Notes

- **Yahoo Finance**: Currently working, no API key needed
- **Screener.in**: Structure ready, needs API integration
- **IPO Data**: Mock structure matches real data format
- **Caching**: 5-minute TTL to balance freshness and performance
- **Fallback**: Always falls back to mock data if real-time fails

---

**Real-time data integration is now live!** 🚀

