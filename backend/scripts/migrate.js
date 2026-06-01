// ===== Database Migration Script - scripts/migrate.js =====
require('dotenv').config();
const neo4j = require('neo4j-driver');

const driver = neo4j.driver(
    process.env.NEO4J_URI,
    neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD)
);

// ===== Sample Data =====
const sampleData = {
    profile: {
        id: 'profile',
        firstName: 'James',
        lastName: 'Mitchell',
        email: 'james.mitchell@verdant.farm',
        phone: '+1 (555) 234-5678',
        estateName: 'Highland Estate Farm'
    },
    preferences: {
        id: 'preferences',
        temperature_unit: 'celsius',
        distance_unit: 'metric',
        currency: 'USD',
        dark_mode: false,
        email_alerts: true,
        sms_notifications: false,
        weekly_reports: true
    },
    crops: [
        {
            id: 'crop-001',
            cropName: 'Highland Arabica',
            cropVariety: 'Bourbon',
            cropLocation: 'Sector A-12',
            cropPlantDate: 'Mar 15, 2025',
            cropHarvestDate: 'Nov 20, 2025',
            cropQuantity: 450,
            cropStatus: 'Growing',
            cropSoilCondition: 'Good',
            cropWaterStatus: 'Optimal'
        },
        {
            id: 'crop-002',
            cropName: 'Organic Barley',
            cropVariety: 'Two-Row',
            cropLocation: 'North Plateau',
            cropPlantDate: 'Feb 01, 2025',
            cropHarvestDate: 'Aug 15, 2025',
            cropQuantity: 320,
            cropStatus: 'Maturing',
            cropSoilCondition: 'Excellent',
            cropWaterStatus: 'Good'
        }
    ],
    fields: [
        {
            id: 'sector-a-12',
            name: 'Sector A-12',
            description: 'Highland coffee plantation - North facing slope',
            status: 'Active',
            area: 28.5,
            pH: 6.9,
            moisture: 72,
            lastUpdated: 'Just now'
        },
        {
            id: 'north-plateau',
            name: 'North Plateau',
            description: 'Organic grain cultivation area',
            status: 'Active',
            area: 35.2,
            pH: 6.5,
            moisture: 58,
            lastUpdated: 'Just now'
        },
        {
            id: 'greenhouse-4',
            name: 'Greenhouse 4',
            description: 'Climate-controlled nursery',
            status: 'Active',
            area: 8.6,
            pH: 7.0,
            moisture: 85,
            lastUpdated: 'Just now'
        },
        {
            id: 'east-valley',
            name: 'East Valley',
            description: 'Fallow field - soil recovery phase',
            status: 'Fallow',
            area: 42.1,
            pH: 0,
            moisture: 0,
            lastUpdated: 'May 20, 2026'
        }
    ],
    equipment: [
        {
            id: 'EQP-001',
            type: 'Tractor',
            model: 'John Deere 8320R',
            status: 'Operational',
            serviceDate: 'Jun 15, 2026',
            year: '2020'
        },
        {
            id: 'EQP-002',
            type: 'Harvester',
            model: 'CLAAS Lexion 600',
            status: 'Maintenance',
            serviceDate: 'OVERDUE',
            year: '2018'
        },
        {
            id: 'EQP-003',
            type: 'Sprayer',
            model: 'Case IH Patriot 3250',
            status: 'Operational',
            serviceDate: 'Jul 22, 2026',
            year: '2021'
        },
        {
            id: 'EQP-004',
            type: 'Planter',
            model: 'AGCO Fendt Planter',
            status: 'Operational',
            serviceDate: 'Aug 10, 2026',
            year: '2019'
        },
        {
            id: 'EQP-005',
            type: 'Irrigation Pump',
            model: 'Xylem 30 kW',
            status: 'Operational',
            serviceDate: 'Sep 01, 2026',
            year: '2017'
        },
        {
            id: 'EQP-006',
            type: 'Cultivator',
            model: 'Kuhn Versatile',
            status: 'Operational',
            serviceDate: 'Jun 28, 2026',
            year: '2019'
        },
        {
            id: 'EQP-007',
            type: 'Soil Sensor Array',
            model: 'Trimble GreenSeekerTM',
            status: 'Operational',
            serviceDate: 'Oct 05, 2026',
            year: '2022'
        }
    ]
};

// ===== Migration Functions =====
async function clearDatabase() {
    const session = driver.session();
    try {
        console.log('Clearing existing data...');
        await session.run('MATCH (n) DETACH DELETE n');
        console.log('✓ Database cleared');
    } catch (error) {
        console.error('Error clearing database:', error.message);
        throw error;
    } finally {
        await session.close();
    }
}

async function migrateProfile() {
    const session = driver.session();
    try {
        console.log('Migrating profile...');
        const { id, firstName, lastName, email, phone, estateName } = sampleData.profile;
        
        await session.run(
            `CREATE (p:Profile {
                id: $id,
                firstName: $firstName,
                lastName: $lastName,
                email: $email,
                phone: $phone,
                estateName: $estateName,
                createdAt: timestamp()
            })`,
            { id, firstName, lastName, email, phone, estateName }
        );
        
        console.log('✓ Profile migrated');
    } catch (error) {
        console.error('Error migrating profile:', error.message);
        throw error;
    } finally {
        await session.close();
    }
}

async function migratePreferences() {
    const session = driver.session();
    try {
        console.log('Migrating preferences...');
        const { id, temperature_unit, distance_unit, currency, dark_mode, email_alerts, sms_notifications, weekly_reports } = sampleData.preferences;
        
        await session.run(
            `CREATE (p:Preferences {
                id: $id,
                temperature_unit: $temperature_unit,
                distance_unit: $distance_unit,
                currency: $currency,
                dark_mode: $dark_mode,
                email_alerts: $email_alerts,
                sms_notifications: $sms_notifications,
                weekly_reports: $weekly_reports,
                createdAt: timestamp()
            })`,
            { id, temperature_unit, distance_unit, currency, dark_mode, email_alerts, sms_notifications, weekly_reports }
        );
        
        console.log('✓ Preferences migrated');
    } catch (error) {
        console.error('Error migrating preferences:', error.message);
        throw error;
    } finally {
        await session.close();
    }
}

async function migrateCrops() {
    const session = driver.session();
    try {
        console.log('Migrating crops...');
        
        for (const crop of sampleData.crops) {
            const { id, cropName, cropVariety, cropLocation, cropPlantDate, cropHarvestDate, cropQuantity, cropStatus, cropSoilCondition, cropWaterStatus } = crop;
            
            await session.run(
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
                })`,
                { id, cropName, cropVariety, cropLocation, cropPlantDate, cropHarvestDate, cropQuantity, cropStatus, cropSoilCondition, cropWaterStatus }
            );
        }
        
        console.log(`✓ ${sampleData.crops.length} crops migrated`);
    } catch (error) {
        console.error('Error migrating crops:', error.message);
        throw error;
    } finally {
        await session.close();
    }
}

async function migrateFields() {
    const session = driver.session();
    try {
        console.log('Migrating fields...');
        
        for (const field of sampleData.fields) {
            const { id, name, description, status, area, pH, moisture, lastUpdated } = field;
            
            await session.run(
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
                })`,
                { id, name, description, status, area, pH, moisture, lastUpdated }
            );
        }
        
        console.log(`✓ ${sampleData.fields.length} fields migrated`);
    } catch (error) {
        console.error('Error migrating fields:', error.message);
        throw error;
    } finally {
        await session.close();
    }
}

async function migrateEquipment() {
    const session = driver.session();
    try {
        console.log('Migrating equipment...');
        
        for (const equip of sampleData.equipment) {
            const { id, type, model, status, serviceDate, year } = equip;
            
            await session.run(
                `CREATE (e:Equipment {
                    id: $id,
                    type: $type,
                    model: $model,
                    status: $status,
                    serviceDate: $serviceDate,
                    year: $year,
                    createdAt: timestamp()
                })`,
                { id, type, model, status, serviceDate, year }
            );
        }
        
        console.log(`✓ ${sampleData.equipment.length} equipment items migrated`);
    } catch (error) {
        console.error('Error migrating equipment:', error.message);
        throw error;
    } finally {
        await session.close();
    }
}

// ===== Run Migration =====
async function runMigration() {
    try {
        console.log('\n========================================');
        console.log('  Verdant Database Migration');
        console.log('========================================\n');
        
        // Test connection
        const session = driver.session();
        await session.run('RETURN 1');
        await session.close();
        console.log('✓ Connected to Neo4j\n');
        
        // Run migrations
        await clearDatabase();
        await migrateProfile();
        await migratePreferences();
        await migrateCrops();
        await migrateFields();
        await migrateEquipment();
        
        console.log('\n========================================');
        console.log('  Migration Complete!');
        console.log('========================================\n');
        
        process.exit(0);
    } catch (error) {
        console.error('\n✗ Migration failed:', error.message);
        process.exit(1);
    } finally {
        await driver.close();
    }
}

runMigration();
