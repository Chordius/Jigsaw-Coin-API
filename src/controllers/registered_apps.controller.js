const appsRepo = require('../repository/registered_apps.repository');
const baseResponse = require('../utils/base_response.util');
const crypto = require('crypto');

const authenticateApp = async (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey) {
        return res.status(401).json(baseResponse(false, "API key is missing in headers", null));
    }
    const hashedKey = crypto.createHash('sha256').update(apiKey).digest('hex');

    try {
        const data = await appsRepo.authenticateApp(hashedKey);

        if (data.length === 0) {
            return res.status(403).json(baseResponse(false, "Invalid API Key", null));
        }

        req.appClient = data[0];
        next();
    } catch (err) {
        console.error(err);
        res.status(500).json(baseResponse(false, "Internal server error during authentication", null));
    }
};

module.exports = {
    authenticateApp
}