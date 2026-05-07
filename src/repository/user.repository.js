
const { pool } = require('../database/database');

const userLookup = async (email) => {
    const userRes = await pool.query(
        `SELECT id FROM global_users 
        WHERE email = $1`,
        [email]
    );

    return userRes.rows; // array of rows; controller will inspect rows[0].id
}

const userCreate = async (email) => {
    try {
        const userRes = await pool.query(
            `INSERT INTO global_users (email, balance)
            VALUES ($1, 0) RETURNING id`,
            [email]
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
    userCreate
}