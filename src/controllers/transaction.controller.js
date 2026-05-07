const transactionRepo = require('../repository/transaction.repository');
const baseResponse = require('../utils/base_response.util');
const { pool } = require('../database/database');

const makeTransaction = async (req, res) => {
    const { global_user_id, amount, reference_id } = req.body;
    const appId = req.appClient.id;

    if (!global_user_id || amount == undefined || !reference_id) {
        return res.status(400).json(baseResponse(false, "Missing required payload fields"), null);
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const response = await transactionRepo.makeTransaction(client, global_user_id, amount, reference_id, appId);
        await client.query('COMMIT');

        res.status(200).json(baseResponse(
            true,
            "Transaction Successful",
            { 
                global_transaction_id: response.transactionLog.id,
                new_balance: response.updatedUser.balance
            }
        ))
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(400).json(baseResponse(false, err.message, null));
    } finally {
        client.release();
    }
}

const getBalance = async (req, res) => {
    const { id } = req.params;

    try {
        const response = await transactionRepo.getBalance(id);

        if (response.length === 0) {
            return res.status(403).json(baseResponse(false, "Email/User not found in database", null));
        }

        res.status(200).json(baseResponse(
            true,
            "Balance Return",
            { 
                balance: parseFloat(response[0].balance),
            }
        ))
    } catch (err) {
        console.error(err);
        res.status(500).json(baseResponse(false, "Internal server error during authentication", null));
    }
}

const getHistory = async (req, res) => {
    const { id } = req.params;

    try {
        const response = await transactionRepo.getHistory(id);

        if (response.length === 0) {
            return res.status(403).json(baseResponse(false, "User not found in database", null));
        }

        res.status(200).json(baseResponse(
            true,
            "Found history for the user",
            response
        ))
    } catch (err) {
        console.error(err);
        res.status(500).json(baseResponse(false, "Internal server error during authentication", null));
    }
}


module.exports = {
    makeTransaction,
    getBalance,
    getHistory
}