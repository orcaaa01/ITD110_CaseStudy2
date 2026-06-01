# Verdant Frontend Dev Server

Simple Express.js server for serving the Verdant frontend application.

## Quick Start

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Frontend Server
```bash
npm start
```

Expected output:
```
✓ Verdant Frontend Server running on http://localhost:3000
✓ Access the app at:
  - Dashboard: http://localhost:3000
  - Inventory: http://localhost:3000/inventory.html
  - ... etc
```

### 3. Access the Application

| Page | URL |
|------|-----|
| Login (Default) | http://localhost:3000 |
| Dashboard | http://localhost:3000/dashboard or http://localhost:3000/index.html |
| Crop Inventory | http://localhost:3000/inventory.html |
| Field Management | http://localhost:3000/fields.html |
| Equipment | http://localhost:3000/equipment.html |
| Harvest | http://localhost:3000/harvest.html |
| Settings | http://localhost:3000/settings.html |
| Register | http://localhost:3000/register.html |

## Running Both Frontend and Backend

### Terminal 1 - Backend API
```bash
cd backend
npm start
```
(Runs on http://localhost:5000/api)

### Terminal 2 - Frontend
```bash
cd frontend
npm start
```
(Runs on http://localhost:3000)

## How It Works

- **Frontend Server** (port 3000): Serves all HTML files and static assets
- **Backend API** (port 5000): Provides Neo4j database endpoints
- **Frontend Code**: Located in `html/` and `js/` directories
- **CORS Enabled**: Frontend can freely call backend API

## File Structure

```
frontend/
├── server.js       # Express frontend server
├── package.json    # Dependencies
└── .gitignore

../html/           # HTML files (served by this server)
../js/             # JavaScript files (served by this server)
```

## Environment

No environment configuration needed for the frontend server. It automatically:
- Serves static files from `../html/`
- Proxies JS files from `../js/`
- Enables CORS for API calls
- Listens on port 3000

## Troubleshooting

### Port 3000 already in use
Change the PORT in `server.js` to another port (e.g., 3001):
```javascript
const PORT = 3001;
```

### Can't find HTML files
Make sure you're in the correct directory:
```bash
cd frontend  # Must be in frontend folder
npm install
npm start
```

### API not responding
Make sure backend is running on port 5000:
```bash
cd backend
npm start
```

## Next Steps

1. Start the backend server (terminal 1)
2. Start the frontend server (terminal 2)
3. Open http://localhost:3000 in your browser
4. App will automatically use API if available, falls back to localStorage
