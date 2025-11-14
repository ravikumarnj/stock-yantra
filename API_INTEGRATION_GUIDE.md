# API Integration Guide - Stock Yantra

## Current API Status & Issues

### ❌ **Current Problems:**

1. **NSE/BSE Free APIs:**
   - Rate limiting (too many requests get blocked)
   - Requires proper session management
   - Timeout issues (10-15 seconds)
   - May require IP whitelisting for production

2. **Screener.in Web Scraping:**
   - Slow response times (15-20 seconds)
   - May block automated requests
   - HTML structure changes break scraping
   - Not reliable for production

3. **Yahoo Finance API:**
   - Works for basic price data
   - Limited financial metrics
   - No order book data
   - Rate limits apply

### ✅ **Recommended Solutions:**

## Option 1: Zerodha Kite Connect API (Recommended)

**Pros:**
- ✅ Official API from Zerodha (India's largest broker)
- ✅ Real-time market data
- ✅ Order book, quotes, historical data
- ✅ Free for Zerodha account holders
- ✅ Well-documented
- ✅ High reliability

**Cons:**
- ❌ Requires Zerodha trading account
- ❌ Need to create API key
- ❌ OAuth authentication required

**Setup Steps:**
1. Open Zerodha trading account
2. Go to Kite Connect Console: https://developers.kite.trade/
3. Create an app and get API key & secret
4. Implement OAuth flow
5. Use Kite Connect API for real-time data

**API Endpoints:**
- `GET /quote` - Real-time quotes
- `GET /quote/ltp` - Last traded price
- `GET /quote/ohlc` - OHLC data
- `GET /quote/market-depth` - Order book data
- `GET /instruments` - All instruments list

**Documentation:** https://kite.trade/docs/connect/v3/

---

## Option 2: Dhan API

**Pros:**
- ✅ Official API from Dhan (broker)
- ✅ Real-time market data
- ✅ Free for Dhan account holders
- ✅ RESTful API

**Cons:**
- ❌ Requires Dhan trading account
- ❌ Need API key
- ❌ Less popular than Zerodha

**Setup Steps:**
1. Open Dhan trading account
2. Get API credentials from Dhan
3. Implement authentication
4. Use Dhan API endpoints

**Documentation:** https://dhanhq.co/api-docs/

---

## Option 3: Paid APIs (For Production)

### 1. **Alpha Vantage**
- **Cost:** Free tier (5 calls/min), Paid ($49.99/month)
- **Coverage:** Global markets including India
- **Data:** Real-time quotes, historical data, fundamentals
- **Link:** https://www.alphavantage.co/

### 2. **Finnhub**
- **Cost:** Free tier (60 calls/min), Paid ($9-99/month)
- **Coverage:** Global markets
- **Data:** Real-time quotes, news, financials
- **Link:** https://finnhub.io/

### 3. **NSE Data API (Paid)**
- **Cost:** Contact NSE for pricing
- **Coverage:** NSE stocks only
- **Data:** Official NSE data
- **Link:** https://www.nseindia.com/

### 4. **BSE Data API (Paid)**
- **Cost:** Contact BSE for pricing
- **Coverage:** BSE stocks only
- **Data:** Official BSE data
- **Link:** https://www.bseindia.com/

---

## Option 4: Free Alternatives (Current Implementation)

### Current Setup:
- ✅ Yahoo Finance (basic prices) - **Working**
- ⚠️ NSE/BSE scraping - **Unreliable (timeouts)**
- ⚠️ Screener.in scraping - **Slow (15-20s timeouts)**

### Improvements Made:
1. **Increased timeouts** to 15-20 seconds
2. **Added mock data fallback** when APIs fail
3. **Rate limiting** to avoid overwhelming APIs
4. **Sequential processing** instead of parallel
5. **Caching** to reduce API calls

---

## Implementation Recommendations

### For Development (Current):
- ✅ Use mock data fallback (already implemented)
- ✅ Cache API responses (5-minute TTL)
- ✅ Show "Mock Data" flag in UI
- ✅ Log API failures for debugging

### For Production:
1. **Best Option:** Integrate Zerodha Kite Connect API
   - Most reliable
   - Free with account
   - Real-time data
   - Official support

2. **Alternative:** Use paid API (Alpha Vantage/Finnhub)
   - No account needed
   - Global coverage
   - Reliable
   - Costs money

3. **Hybrid Approach:**
   - Use Zerodha for order book data
   - Use Yahoo Finance for basic prices
   - Use Screener.in for financials (with caching)

---

## Quick Fix Applied

I've updated the code to:
1. ✅ Increase timeouts to 15 seconds
2. ✅ Add mock data fallback when APIs fail
3. ✅ Better error handling (don't log every timeout)
4. ✅ Flag mock data in response

**The app will now work even when APIs are unavailable** - it will use mock data for development.

---

## Next Steps

1. **For Development:** Current setup is fine (mock data fallback)
2. **For Production:** 
   - Set up Zerodha Kite Connect API (recommended)
   - OR subscribe to paid API service
   - OR implement better caching and rate limiting

---

## Zerodha Kite Connect Integration Example

```javascript
// Install: npm install kiteconnect

const KiteConnect = require('kiteconnect').KiteConnect;

const kc = new KiteConnect({
  api_key: process.env.ZERODHA_API_KEY
});

// After OAuth, get access token
kc.setAccessToken(process.env.ZERODHA_ACCESS_TOKEN);

// Get real-time quote
const quote = await kc.getQuote(['NSE:RELIANCE', 'NSE:TCS']);

// Get order book (market depth)
const marketDepth = await kc.getQuote(['NSE:RELIANCE']);
const orderBook = marketDepth['NSE:RELIANCE'].depth;
```

---

## Summary

**Current Status:**
- ⚠️ Free APIs are unreliable (timeouts, rate limits)
- ✅ Mock data fallback implemented
- ✅ App works even when APIs fail

**Recommended for Production:**
- 🎯 **Zerodha Kite Connect API** (best option - free with account)
- 💰 **Paid APIs** (Alpha Vantage/Finnhub) if no broker account
- 🔄 **Hybrid approach** (mix of free + paid APIs)

**Action Items:**
1. For now: App works with mock data fallback ✅
2. For production: Set up Zerodha Kite Connect API
3. Consider paid API if broker account not possible

