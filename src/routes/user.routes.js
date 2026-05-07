const express = require('express')
const router = express.Router()
const { authenticateApp } = require('../controllers/registered_apps.controller.js')
const { userLookup, userCreate } = require('../controllers/user.controller.js')

router.get('/lookup/:email', authenticateApp, userLookup);
router.post('/create', authenticateApp, userCreate);

module.exports = router;