const userRepo = require('../repository/user.repository');
const baseResponse = require('../utils/base_response.util');
const bcrypt = require('bcryptjs');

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

const userRegister = async (req, res) => {
    const { email, password } = req.body; 

    try {
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const row = await userRepo.userCreate(email, password_hash);

        res.status(201).json(baseResponse(
            true,
            "User created",
            { global_user_id: row.id }
        ));
    } catch (err) {
        if (err.message === 'User already exists') {
            return res.status(409).json(baseResponse(false, "Email already registered globally", null));
        }
        console.error(err);
        res.status(500).json(baseResponse(false, "Internal server error during registration", null));
    }
}

const userLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        const rows = await userRepo.getUserByEmail(email);

        if (rows.length === 0) {
            return res.status(401).json(baseResponse(false, "Invalid email or password", null));
        }

        const user = rows[0];

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json(baseResponse(false, "Invalid email or password", null));
        }

        res.status(200).json(baseResponse(
            true,
            "Login successful",
            { global_user_id: user.id }
        ));
    } catch (err) {
        console.error(err);
        res.status(500).json(baseResponse(false, "Internal server error during login", null));
    }
}

module.exports = {
    userLookup,
    userRegister,
    userLogin
}