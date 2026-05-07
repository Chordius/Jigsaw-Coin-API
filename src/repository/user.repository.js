
const { pool } = require('../database/database');

const userLookup = async (email) => {
    const userRes = await pool.query(
        `SELECT id FROM global_users 
        WHERE email = $1`,
        [email]
    );

    return userRes.rows; // array of rows; controller will inspect rows[0].id
}

const getUserByEmail = async (email) => {
    const userRes = await pool.query(
        `SELECT id, password_hash FROM global_users 
        WHERE email = $1`,
        [email]
    );

    return userRes.rows;
}

const userCreate = async (email, password_hash) => {
    try {
        const userRes = await pool.query(
            `INSERT INTO global_users (email, password_hash, balance)
            VALUES ($1, $2, 0) RETURNING id`,
            [email, password_hash]
        );
        return userRes.rows[0];
    } catch (err) {
        if (err.code === '23505') { // unique_violation error code
            throw new Error('User already exists');
        }
        throw err;
    }
}

module.exports = {
    userLookup,
    userCreate,
    getUserByEmail
}