
const { pool } = require('../database/database');

const authenticateApp = async (hashedKey) => {
    const result = await pool.query(
        'SELECT id, app_name FROM registered_apps WHERE api_key_hash = $1',
        [hashedKey]
    );

    return result.rows;
}

module.exports = {
    authenticateApp
}