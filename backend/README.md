# Verdant Backend API - Neo4j Integration

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Neo4j Connection
Edit `.env` file with your Neo4j credentials:
```env
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password
PORT=5000
```

**Common Neo4j Ports:**
- Local Desktop: `bolt://localhost:7687`
- Docker: `bolt://localhost:7687`
- Neo4j Cloud: Use your AuraDB URI

### 3. Verify Neo4j is Running
Before starting the backend, ensure Neo4j is running:
- **Desktop**: Open Neo4j Desktop and start your database
- **Docker**: `docker run --name neo4j -p 7687:7687 -e NEO4J_AUTH=neo4j/password neo4j:latest`

### 4. Start the Backend Server
```bash
npm start
```

Expected output:
```
✓ Connected to Neo4j
✓ Verdant Backend Server running on http://localhost:5000
✓ API available at http://localhost:5000/api
```

### 5. Migrate Sample Data
In a new terminal:
```bash
npm run migrate
```

This will:
- Clear existing database
- Create Profile node (user information)
- Create Preferences node (app settings)
- Create 2 Crop nodes (sample crops)
- Create 4 Field nodes (farm zones)
- Create 7 Equipment nodes (machinery)

### API Endpoints

#### Profile
- `GET /api/profile` - Get user profile
- `POST /api/profile` - Update user profile

#### Preferences
- `GET /api/preferences` - Get app preferences
- `POST /api/preferences` - Update preferences

#### Crops
- `GET /api/crops` - List all crops
- `POST /api/crops` - Create new crop
- `PUT /api/crops/:id` - Update crop
- `DELETE /api/crops/:id` - Delete crop

#### Fields
- `GET /api/fields` - List all fields
- `POST /api/fields` - Create new field
- `PUT /api/fields/:id` - Update field
- `DELETE /api/fields/:id` - Delete field

#### Equipment
- `GET /api/equipment` - List all equipment
- `POST /api/equipment` - Create new equipment
- `PUT /api/equipment/:id` - Update equipment
- `DELETE /api/equipment/:id` - Delete equipment

### Example API Calls

**Get all crops:**
```bash
curl http://localhost:5000/api/crops
```

**Create new crop:**
```bash
curl -X POST http://localhost:5000/api/crops \
  -H "Content-Type: application/json" \
  -d '{
    "id": "crop-003",
    "cropName": "Tomato",
    "cropVariety": "Heirloom",
    "cropLocation": "Greenhouse 4",
    "cropPlantDate": "Apr 01, 2026",
    "cropHarvestDate": "Jun 30, 2026",
    "cropQuantity": 150,
    "cropStatus": "Growing",
    "cropSoilCondition": "Good",
    "cropWaterStatus": "Optimal"
  }'
```

## Neo4j Query Console

View your database in Neo4j Browser:
1. Open Neo4j Desktop or http://localhost:7474 (if using Docker)
2. Run queries like:
   ```
   MATCH (n) RETURN n
   MATCH (c:Crop) RETURN c
   MATCH (p:Profile) RETURN p
   ```

## Troubleshooting

### "Connection refused" error
- Check if Neo4j is running
- Verify NEO4J_URI in .env matches your setup
- Default port is 7687 (not 7474 which is the browser)

### "Authentication failed" error
- Verify NEO4J_USER and NEO4J_PASSWORD in .env
- Default Neo4j credentials are usually `neo4j:password`

### "EADDRINUSE" error (port already in use)
- Change PORT in .env to another port (e.g., 5001)
- Or kill the process using port 5000

## Next Steps

After setup, update your frontend to use the API instead of localStorage:
- Replace localStorage calls with API endpoints
- Use fetch() to call `http://localhost:5000/api/...`
- See frontend integration guide for details
