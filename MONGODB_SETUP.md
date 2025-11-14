# 🗄️ MongoDB Setup Guide

You have **3 options** to set up MongoDB for Stock Yantra. Choose the one that works best for you!

## ✅ Option 1: MongoDB Atlas (Cloud - RECOMMENDED) ⭐

**Best for:** Quick setup, no local installation needed, free tier available

### Steps:

1. **Sign up for MongoDB Atlas** (Free)
   - Go to: https://www.mongodb.com/cloud/atlas/register
   - Create a free account

2. **Create a Free Cluster**
   - Click "Build a Database"
   - Choose "FREE" (M0) tier
   - Select a cloud provider and region (closest to you)
   - Click "Create"

3. **Create Database User**
   - Go to "Database Access" → "Add New Database User"
   - Username: `stockyantra` (or your choice)
   - Password: Generate a secure password (save it!)
   - Database User Privileges: "Atlas admin" or "Read and write to any database"
   - Click "Add User"

4. **Whitelist Your IP**
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Or add your specific IP address
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Database" → Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `stockyantra`

6. **Update Your .env File**
   ```env
   MONGODB_URI=mongodb+srv://stockyantra:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/stockyantra?retryWrites=true&w=majority
   ```

7. **Restart Your Server**
   ```bash
   # The server should automatically reconnect
   ```

---

## ✅ Option 2: Local MongoDB Installation

**Best for:** Full control, offline development, learning MongoDB

### Windows Installation:

1. **Download MongoDB Community Server**
   - Go to: https://www.mongodb.com/try/download/community
   - Select: Windows, MSI package
   - Download and run the installer

2. **Install MongoDB**
   - Choose "Complete" installation
   - Install as a Windows Service (recommended)
   - Install MongoDB Compass (GUI tool - optional but helpful)

3. **Start MongoDB Service**
   ```powershell
   # Check if MongoDB is running
   Get-Service MongoDB
   
   # If not running, start it
   Start-Service MongoDB
   ```

4. **Verify Installation**
   ```bash
   mongod --version
   ```

5. **Your .env is already configured!**
   ```env
   MONGODB_URI=mongodb://localhost:27017/stockyantra
   ```

6. **Restart Your Server**
   ```bash
   cd backend
   npm run dev
   ```

### Mac Installation (Homebrew):

```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify
mongod --version
```

### Linux Installation:

```bash
# Ubuntu/Debian
sudo apt-get install -y mongodb

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify
mongod --version
```

---

## ✅ Option 3: Continue Without MongoDB (For Now)

**Best for:** Phase 1-2 development (UI/UX), set up database later

### What Works:
- ✅ Backend server runs
- ✅ API endpoints (will return mock data)
- ✅ Frontend development
- ✅ UI/UX work

### What Doesn't Work:
- ❌ User authentication (Phase 3)
- ❌ Watchlist persistence (Phase 4)
- ❌ Data storage

### When to Set Up MongoDB:
- Before starting **Phase 3** (Backend API Development)
- When you need to save user data
- When implementing authentication

---

## 🔍 Verify MongoDB Connection

Once MongoDB is set up, you should see:

```
✅ MongoDB connected successfully
🚀 Server running on port 5000
📊 Environment: development
🌐 API available at http://localhost:5000
```

## 🛠️ MongoDB Compass (Optional GUI Tool)

MongoDB Compass is a visual tool to view and manage your database:

- **Download**: https://www.mongodb.com/products/compass
- **Connect**: Use your connection string from Atlas or `mongodb://localhost:27017`

## 📚 Next Steps

1. **Choose an option above** (Atlas recommended for beginners)
2. **Update your `backend/.env` file** with the connection string
3. **Restart your backend server**
4. **Verify connection** - you should see "✅ MongoDB connected successfully"
5. **Continue with Phase 2** (UI development) or **Phase 3** (API development)

## ❓ Troubleshooting

### "Connection refused" error
- **Local MongoDB**: Make sure MongoDB service is running
- **Atlas**: Check IP whitelist and connection string

### "Authentication failed"
- **Atlas**: Verify username and password in connection string
- Make sure you replaced `<password>` with actual password

### "Network timeout"
- **Atlas**: Check your internet connection
- Verify IP address is whitelisted in Atlas

---

**Need help?** Check the MongoDB documentation or ask in the project issues!

