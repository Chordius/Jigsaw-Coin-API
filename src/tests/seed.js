require('dotenv').config();
const { Pool } = require('pg');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

const pool = new Pool({ connectionString: process.env.PG_CONNECTION_STRING });

function generateApiKey() {
    return crypto.randomBytes(32).toString('hex');
}

function hashApiKey(apiKey) {
    return crypto.createHash('sha256').update(apiKey).digest('hex');
}

async function seed() {
    const client = await pool.connect();
    try {
        console.log('Starting database seed...');
        await client.query('BEGIN');

        // Clear existing data (Cascade deletes transactions)
        await client.query('TRUNCATE TABLE global_transactions, registered_apps, global_users CASCADE');

        // 1. Insert Dummy Global Users
        const user1Id = uuidv4();
        const user2Id = uuidv4();
        
        await client.query(
            `INSERT INTO global_users (id, email, password_hash, balance) VALUES 
            ($1, 'jesaya@ftui.ac.id', 'hashed_pw_1', 5000.00),
            ($2, 'friend@ftui.ac.id', 'hashed_pw_2', 150.00)`,
            [user1Id, user2Id]
        );
        console.log(`\nInserted Users:\nUser 1 (Jesaya): ${user1Id}\nUser 2 (Friend): ${user2Id}`);

        // 2. Register Apps & Generate API Keys
        const apps = ['Polymarket_Kelompok22', 'GachaApp_Friend1', 'Ecommerce_Friend2'];
        
        console.log('\n--- GENERATED API KEYS (COPY THESE NOW) ---');
        for (const appName of apps) {
            const appId = uuidv4();
            const rawApiKey = generateApiKey();
            const hashedKey = hashApiKey(rawApiKey);

            await client.query(
                `INSERT INTO registered_apps (id, app_name, api_key_hash) VALUES ($1, $2, $3)`,
                [appId, appName, hashedKey]
            );
            
            console.log(`App: ${appName}`);
            console.log(`App ID: ${appId}`);
            console.log(`Raw API Key: ${rawApiKey}`);
            console.log('-------------------------------------------');
        }

        await client.query('COMMIT');
        console.log('\nSeed complete! Give the Raw API Keys to your friends.');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Seed failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

seed();