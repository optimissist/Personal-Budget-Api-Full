const express = require('express');
const db = require('../db');
const transactionsRouter = express.Router();

const transactionsColumns = 'id, envelope_id, amount, recipient, date';

transactionsRouter.param('transactionId', async (req, res, next, id) => {
  try {
    const transactionId = Number(id);
    const result = await db.query('SELECT * FROM transactions WHERE id = $1', [transactionId]);

    if (result.rows.length === 0) {
      return res.status(404).send({ message: `Transaction ${id} not found` });
    }

    req.transaction = result.rows[0];
    next();
  } catch (err) {
    next(err);
  }
});

transactionsRouter.get('/', async (req, res) => {
    try {
        const results = await db.query(`select ${transactionsColumns} from transactions order by date, id`)
        res.json(results.rows);
    } catch (err) {
        res.status(500).json({message: 'Could not load transactions'})
    }
});

transactionsRouter.get('/:transactionId',  (req, res) => {
  res.json(req.transaction);
});


module.exports = transactionsRouter;