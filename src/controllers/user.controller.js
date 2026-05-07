const userRepo = require('../repository/user.repository');
const baseResponse = require('../utils/base_response.util');

const userLookup = async (req, res) => {
    const { email } = req.params;

    try {
        const rows = await userRepo.userLookup(email);

        if (rows.length === 0) {
            return res.status(403).json(baseResponse(false, "User not found in database", null));
        }

        res.status(200).json(baseResponse(
            true,
            "Found user",
            { global_user_id: rows[0].id }
        ))
    } catch (err) {
        console.error(err);
        res.status(500).json(baseResponse(false, "Internal server error during authentication", null));
    }
}

const userCreate = async (req, res) => {
    const { email, password_hash } = req.body;

    try {
        const row = await userRepo.userCreate(email, password_hash);

        res.status(200).json(baseResponse(
            true,
            "User created",
            { global_user_id: row.id }
        ))
    } catch (err) {
        console.error(err);
        res.status(500).json(baseResponse(false, "Internal server error during authentication", null));
    }
}

module.exports = {
    userLookup,
    userCreate
}