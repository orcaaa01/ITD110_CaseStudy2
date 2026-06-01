// ===== Verdant Backend Server - server.js =====
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const neo4j = require('neo4j-driver');

const app = express();
const PORT = process.env.PORT || 5000;

// ===== Initialize Neo4j Driver =====
const driver = neo4j.driver(
    process.env.NEO4J_URI,
    neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD)
);

// ===== Middleware =====
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ===== Test Neo4j Connection =====
async function verifyConnection() {
    try {
        const session = driver.session();
        await session.run('RETURN 1');
        await session.close();
        console.log('✓ Connected to Neo4j');
        return true;
    } catch (error) {
        console.error('✗ Neo4j connection failed:', error.message);
        return false;
    }
}

// ===== Routes =====
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', port: PORT });
});

// ===== Profile Routes =====
app.get('/api/profile', async (req, res) => {
    const session = driver.session();
    try {
        const result = await session.run('MATCH (p:Profile) RETURN p LIMIT 1');
        const profile = result.records.length > 0 ? result.records[0].get('p').properties : null;
        res.json(profile || {});
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Register New User =====
app.post('/api/register', async (req, res) => {
    const session = driver.session();
    try {
        const { firstName, lastName, email, phone, estateName, password } = req.body;
        
        console.log('Registration request received:', { firstName, lastName, email, phone, estateName, password });
        
        // Validate input
        if (!firstName || !lastName || !email || !password) {
            console.error('Validation failed: Missing required fields');
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (password.length < 6) {
            console.error('Validation failed: Password too short');
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Check if email already exists
        const emailCheck = await session.run(
            'MATCH (p:Profile {email: $email}) RETURN COUNT(p) as count',
            { email }
        );
        
        if (emailCheck.records[0].get('count').toNumber() > 0) {
            console.error('Validation failed: Email already registered');
            return res.status(409).json({ error: 'Email already registered' });
        }

        // Create new profile node
        const result = await session.run(
            `CREATE (p:Profile {
                id: $email,
                firstName: $firstName,
                lastName: $lastName,
                email: $email,
                phone: $phone,
                estateName: $estateName,
                password: $password,
                createdAt: timestamp()
            })
            RETURN p`,
            { firstName, lastName, email, phone, estateName, password }
        );
        
        console.log('Profile created successfully:', result.records[0].get('p').properties);
        
        res.status(201).json({ 
            success: true, 
            message: 'Registration successful',
            profile: result.records[0].get('p').properties 
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Login User =====
app.post('/api/login', async (req, res) => {
    const session = driver.session();
    try {
        const { email, password } = req.body;
        
        // Validate input
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        // Find user by email and password
        const result = await session.run(
            'MATCH (p:Profile {email: $email, password: $password}) RETURN p',
            { email, password }
        );

        if (result.records.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const profile = result.records[0].get('p').properties;
        
        // Return profile data (without password)
        const { password: _, ...profileWithoutPassword } = profile;
        
        res.json({ 
            success: true, 
            message: 'Login successful',
            profile: profileWithoutPassword
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Update Profile =====
app.post('/api/profile', async (req, res) => {
    const session = driver.session();
    try {
        const { firstName, lastName, email, phone, estateName } = req.body;
        
        const result = await session.run(
            `MERGE (p:Profile {id: 'profile'})
             SET p.firstName = $firstName,
                 p.lastName = $lastName,
                 p.email = $email,
                 p.phone = $phone,
                 p.estateName = $estateName
             RETURN p`,
            { firstName, lastName, email, phone, estateName }
        );
        
        res.json(result.records[0].get('p').properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Preferences Routes =====
app.get('/api/preferences', async (req, res) => {
    const session = driver.session();
    try {
        const result = await session.run('MATCH (p:Preferences) RETURN p LIMIT 1');
        const prefs = result.records.length > 0 ? result.records[0].get('p').properties : null;
        res.json(prefs || {});
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.post('/api/preferences', async (req, res) => {
    const session = driver.session();
    try {
        const { temperature_unit, distance_unit, currency, dark_mode, email_alerts, sms_notifications, weekly_reports } = req.body;
        
        const result = await session.run(
            `MERGE (p:Preferences {id: 'preferences'})
             SET p.temperature_unit = $temperature_unit,
                 p.distance_unit = $distance_unit,
                 p.currency = $currency,
                 p.dark_mode = $dark_mode,
                 p.email_alerts = $email_alerts,
                 p.sms_notifications = $sms_notifications,
                 p.weekly_reports = $weekly_reports
             RETURN p`,
            { temperature_unit, distance_unit, currency, dark_mode, email_alerts, sms_notifications, weekly_reports }
        );
        
        res.json(result.records[0].get('p').properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Crops Routes =====
app.get('/api/crops', async (req, res) => {
    const session = driver.session();
    try {
        const result = await session.run('MATCH (c:Crop) RETURN c ORDER BY c.cropName');
        const crops = result.records.map(record => record.get('c').properties);
        res.json(crops);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Get Crops by Field =====
app.get('/api/crops/field/:fieldId', async (req, res) => {
    const session = driver.session();
    try {
        const { fieldId } = req.params;
        const result = await session.run(
            `MATCH (f:Field {id: $fieldId})<-[:PLANTED_IN]-(c:Crop)
             RETURN c ORDER BY c.cropName`,
            { fieldId }
        );
        const crops = result.records.map(record => record.get('c').properties);
        res.json(crops);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.post('/api/crops', async (req, res) => {
    const session = driver.session();
    try {
        const { id, cropName, cropVariety, cropLocation, fieldId, cropPlantDate, cropHarvestDate, cropQuantity, cropStatus, cropSoilCondition, cropWaterStatus } = req.body;
        
        // Create crop node and establish relationship with field
        const result = await session.run(
            `CREATE (c:Crop {
                id: $id,
                cropName: $cropName,
                cropVariety: $cropVariety,
                cropLocation: $cropLocation,
                cropPlantDate: $cropPlantDate,
                cropHarvestDate: $cropHarvestDate,
                cropQuantity: $cropQuantity,
                cropStatus: $cropStatus,
                cropSoilCondition: $cropSoilCondition,
                cropWaterStatus: $cropWaterStatus,
                createdAt: timestamp()
            })
            WITH c
            OPTIONAL MATCH (f:Field {id: $fieldId})
            WITH c, f
            FOREACH (field IN CASE WHEN f IS NOT NULL THEN [f] ELSE [] END |
                CREATE (c)-[:PLANTED_IN]->(field)
            )
            RETURN c`,
            { id, cropName, cropVariety, cropLocation, fieldId, cropPlantDate, cropHarvestDate, cropQuantity, cropStatus, cropSoilCondition, cropWaterStatus }
        );
        
        res.json(result.records[0].get('c').properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.put('/api/crops/:id', async (req, res) => {
    const session = driver.session();
    try {
        const { id } = req.params;
        const { cropName, cropVariety, cropLocation, fieldId, cropPlantDate, cropHarvestDate, cropQuantity, cropStatus, cropSoilCondition, cropWaterStatus } = req.body;
        
        const result = await session.run(
            `MATCH (c:Crop {id: $id})
             SET c.cropName = $cropName,
                 c.cropVariety = $cropVariety,
                 c.cropLocation = $cropLocation,
                 c.cropPlantDate = $cropPlantDate,
                 c.cropHarvestDate = $cropHarvestDate,
                 c.cropQuantity = $cropQuantity,
                 c.cropStatus = $cropStatus,
                 c.cropSoilCondition = $cropSoilCondition,
                 c.cropWaterStatus = $cropWaterStatus,
                 c.updatedAt = timestamp()
             WITH c
             OPTIONAL MATCH (c)-[r:PLANTED_IN]->()
             DELETE r
             WITH c
             OPTIONAL MATCH (f:Field {id: $fieldId})
             WITH c, f
             FOREACH (field IN CASE WHEN f IS NOT NULL THEN [f] ELSE [] END |
                CREATE (c)-[:PLANTED_IN]->(field)
             )
             RETURN c`,
            { id, cropName, cropVariety, cropLocation, fieldId, cropPlantDate, cropHarvestDate, cropQuantity, cropStatus, cropSoilCondition, cropWaterStatus }
        );
        
        if (result.records.length === 0) {
            return res.status(404).json({ error: 'Crop not found' });
        }
        
        res.json(result.records[0].get('c').properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.delete('/api/crops/:id', async (req, res) => {
    const session = driver.session();
    try {
        const { id } = req.params;
        
        await session.run('MATCH (c:Crop {id: $id}) DETACH DELETE c', { id });
        res.json({ success: true, message: 'Crop deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Fields Routes =====
app.get('/api/fields', async (req, res) => {
    const session = driver.session();
    try {
        const result = await session.run('MATCH (f:Field) RETURN f ORDER BY f.name');
        const fields = result.records.map(record => record.get('f').properties);
        res.json(fields);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.post('/api/fields', async (req, res) => {
    const session = driver.session();
    try {
        const { id, name, description, status, area, pH, moisture, lastUpdated } = req.body;
        
        const result = await session.run(
            `CREATE (f:Field {
                id: $id,
                name: $name,
                description: $description,
                status: $status,
                area: $area,
                pH: $pH,
                moisture: $moisture,
                lastUpdated: $lastUpdated,
                createdAt: timestamp()
            })
            RETURN f`,
            { id, name, description, status, area, pH, moisture, lastUpdated }
        );
        
        res.json(result.records[0].get('f').properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.put('/api/fields/:id', async (req, res) => {
    const session = driver.session();
    try {
        const { id } = req.params;
        const { name, description, status, area, pH, moisture, lastUpdated } = req.body;
        
        const result = await session.run(
            `MATCH (f:Field {id: $id})
             SET f.name = $name,
                 f.description = $description,
                 f.status = $status,
                 f.area = $area,
                 f.pH = $pH,
                 f.moisture = $moisture,
                 f.lastUpdated = $lastUpdated,
                 f.updatedAt = timestamp()
             RETURN f`,
            { id, name, description, status, area, pH, moisture, lastUpdated }
        );
        
        if (result.records.length === 0) {
            return res.status(404).json({ error: 'Field not found' });
        }
        
        res.json(result.records[0].get('f').properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.delete('/api/fields/:id', async (req, res) => {
    const session = driver.session();
    try {
        const { id } = req.params;
        
        await session.run('MATCH (f:Field {id: $id}) DETACH DELETE f', { id });
        res.json({ success: true, message: 'Field deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Equipment Routes =====
app.get('/api/equipment', async (req, res) => {
    const session = driver.session();
    try {
        const result = await session.run(
            `MATCH (e:Equipment)
               OPTIONAL MATCH (e)-[:ASSIGNED_TO]->(f:Field)
             RETURN e, f ORDER BY e.id`
        );
        const equipment = result.records.map(record => {
            const equipProps = record.get('e').properties;
            const fieldNode = record.get('f');
            if (fieldNode) {
                const fieldProps = fieldNode.properties;
                return {
                    ...equipProps,
                    fieldId: fieldProps.id,
                    fieldZone: fieldProps.name
                };
            }
            return equipProps;
        });
        res.json(equipment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.post('/api/equipment', async (req, res) => {
    const session = driver.session();
    try {
        const { id, type, model, status, serviceDate, year, fieldId, fieldZone } = req.body;
        
        const result = await session.run(
            `CREATE (e:Equipment {
                id: $id,
                type: $type,
                model: $model,
                status: $status,
                serviceDate: $serviceDate,
                year: $year,
                fieldId: $fieldId,
                fieldZone: $fieldZone,
                createdAt: timestamp()
            })
            WITH e
            OPTIONAL MATCH (f:Field {id: $fieldId})
            WITH e, f
            FOREACH (field IN CASE WHEN f IS NOT NULL THEN [f] ELSE [] END |
                CREATE (e)-[:ASSIGNED_TO]->(field)
            )
            RETURN e, f`,
            { id, type, model, status, serviceDate, year, fieldId, fieldZone }
        );

        const equipmentRecord = result.records[0].get('e').properties;
        const fieldNode = result.records[0].get('f');
        const response = fieldNode
            ? {
                ...equipmentRecord,
                fieldId: fieldNode.properties.id,
                fieldZone: fieldNode.properties.name
            }
            : equipmentRecord;

        res.json(response);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.put('/api/equipment/:id', async (req, res) => {
    const session = driver.session();
    try {
        const { id } = req.params;
        const { type, model, status, serviceDate, year, fieldId, fieldZone } = req.body;
        
        const result = await session.run(
            `MATCH (e:Equipment {id: $id})
             SET e.type = $type,
                 e.model = $model,
                 e.status = $status,
                 e.serviceDate = $serviceDate,
                 e.year = $year,
                 e.fieldId = $fieldId,
                 e.fieldZone = $fieldZone,
                 e.updatedAt = timestamp()
             WITH e
                 OPTIONAL MATCH (e)-[r:ASSIGNED_TO]->()
             DELETE r
             WITH e
             OPTIONAL MATCH (f:Field {id: $fieldId})
             WITH e, f
             FOREACH (field IN CASE WHEN f IS NOT NULL THEN [f] ELSE [] END |
                     CREATE (e)-[:ASSIGNED_TO]->(field)
             )
             RETURN e, f`,
            { id, type, model, status, serviceDate, year, fieldId, fieldZone }
        );
        
        if (result.records.length === 0) {
            return res.status(404).json({ error: 'Equipment not found' });
        }
        
        const equipmentRecord = result.records[0].get('e').properties;
        const fieldNode = result.records[0].get('f');
        const response = fieldNode
            ? {
                ...equipmentRecord,
                fieldId: fieldNode.properties.id,
                fieldZone: fieldNode.properties.name
            }
            : equipmentRecord;

        res.json(response);
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

app.delete('/api/equipment/:id', async (req, res) => {
    const session = driver.session();
    try {
        const { id } = req.params;
        
        await session.run('MATCH (e:Equipment {id: $id}) DETACH DELETE e', { id });
        res.json({ success: true, message: 'Equipment deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    } finally {
        await session.close();
    }
});

// ===== Start Server =====
const startServer = async () => {
    const isConnected = await verifyConnection();
    
    if (!isConnected) {
        console.error('Failed to connect to Neo4j. Please check your connection settings in .env');
        process.exit(1);
    }
    
    app.listen(PORT, () => {
        console.log(`✓ Verdant Backend Server running on http://localhost:${PORT}`);
        console.log(`✓ API available at http://localhost:${PORT}/api`);
    });
};

// ===== Graceful Shutdown =====
process.on('SIGINT', async () => {
    console.log('\nShutting down...');
    await driver.close();
    process.exit(0);
});

startServer();
