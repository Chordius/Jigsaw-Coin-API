const express = require('express')
const router = express.Router()
const { authenticateApp } = require('../controllers/registered_apps.controller.js')
const { userLookup, userRegister, userLogin } = require('../controllers/user.controller.js')

router.get('/lookup/:email', authenticateApp, userLookup);
router.post('/register', authenticateApp, userRegister);
router.post('/login', authenticateApp, userLogin);

module.exports = router;