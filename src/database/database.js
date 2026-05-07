const { Pool } = require('pg');
require('dotenv').config();

// Database connection setup
const pool = new Pool({
    connectionString: process.env.PG_CONNECTION_STRING,
    ssl: { rejectUnauthorized: false }
});

const connect = async () => {
    try {
        await pool.query('SELECT 1');
        console.log("Database database, I'm living in the database");
    } catch (err) {
        console.error("You suck bro");
    }
}

module.exports = {pool, connect};