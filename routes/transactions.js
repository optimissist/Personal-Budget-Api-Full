const express = require('express');
const db = require('../db');
const transactionsRouter = express.Router();

const transactionsColumns = 'id, envelope_id, amount, recipient, date';

module.exports = transactionsRouter;