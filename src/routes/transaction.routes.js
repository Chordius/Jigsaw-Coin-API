const express = require('express')
const router = express.Router()
const { authenticateApp } = require('../controllers/registered_apps.controller.js')
const { makeTransaction, getBalance, getHistory } = require('../controllers/transaction.controller.js')

router.post('/transaction', authenticateApp, makeTransaction);
router.get('/balance/:id', authenticateApp, getBalance);
router.get('/history/:id', authenticateApp, getHistory);

module.exports = router;