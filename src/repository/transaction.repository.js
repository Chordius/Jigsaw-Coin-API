
const { pool } = require('../database/database');
const baseResponse = require('../utils/base_response.util');

const makeTransaction = async (client, global_user_id, amount, reference_id, appId) => {
    const userRes = await client.query(
        'SELECT balance FROM global_users WHERE id = $1 FOR UPDATE',
        [global_user_id]
    );

    if (userRes.rows.length === 0) {
        throw new Error('User not found in Central Wallet');
    }

    const currentBalance = parseFloat(userRes.rows[0].balance);
    const transactionAmount = parseFloat(amount);

    if (currentBalance + transactionAmount < 0) {
        throw new Error('Insufficient balance');
    }

    const updatedUserRes = await client.query(
        'UPDATE global_users SET balance = balance + $1 WHERE id = $2 RETURNING balance',
        [transactionAmount, global_user_id]
    );

    const txRes = await client.query(
        `INSERT INTO global_transactions 
        (global_user_id, app_id, amount, reference_id) 
        VALUES ($1, $2, $3, $4) RETURNING id`,
        [global_user_id, appId, transactionAmount, reference_id]
    );

    return { 
        transactionLog: txRes.rows[0],
        updatedUser: { balance: parseFloat(updatedUserRes.rows[0].balance) }
    };
};

const getBalance = async (id) => {
    const balanceRes = await pool.query(
        'SELECT balance FROM global_users WHERE id = $1',
        [id]
    );

    return balanceRes.rows;
}

const getHistory = async (id) => {
    const historyRes = await pool.query(
        `SELECT id, app_id, amount, reference_id, created_at
        FROM global_transactions 
        WHERE global_user_id = $1`,
        [id]
    )

    return historyRes.rows;
}

module.exports = {
    makeTransaction,
    getBalance,
    getHistory
}