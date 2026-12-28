const express = require('express');
const db = require('../db');
const {validateTransaction, validateAmount, validateTransactionUpdate} = require('../middleware/validation');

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

transactionsRouter.post('/', validateAmount, validateTransaction, async (req, res) => {
  const { envelope_id, amount, recipient, date } = req.body;

  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const envelopeResult = await client.query(
      'SELECT * FROM envelopes WHERE id = $1 FOR UPDATE',
      [envelope_id]
    );

    if (envelopeResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Envelope not found' });
    }

    if (amount > Number(envelopeResult.rows[0].balance)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Not enough money in that envelope' });
    }

    await client.query(
      'UPDATE envelopes SET balance = balance - $1 WHERE id = $2',
      [amount, envelope_id]
    );

    const transactionResult = await client.query(
      'INSERT INTO transactions (envelope_id, amount, recipient, date) VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE)) RETURNING *',
      [envelope_id, amount, recipient, date]
    );

    await client.query('COMMIT');
    res.status(201).json(transactionResult.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: 'Could not create transaction' });
  } finally {
    client.release();
  }
});

transactionsRouter.put('/:transactionId', validateAmount, validateTransactionUpdate, async (req, res) => {
  const { amount, recipient, date } = req.body;
  const { id, envelope_id } = req.transaction;
  const difference = amount - Number(req.transaction.amount);

  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const envelopeResult = await client.query(
      'SELECT * FROM envelopes WHERE id = $1 FOR UPDATE',
      [envelope_id]
    );

    if (difference > Number(envelopeResult.rows[0].balance)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Not enough money in that envelope' });
    }

    await client.query(
      'UPDATE envelopes SET balance = balance - $1 WHERE id = $2',
      [difference, envelope_id]
    );

    const transactionResult = await client.query(
      'UPDATE transactions SET amount = $1, recipient = COALESCE($2, recipient), date = COALESCE($3::date, date) WHERE id = $4 RETURNING *',
      [amount, recipient, date, id]
    );

    await client.query('COMMIT');
    res.status(200).json(transactionResult.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: 'Could not update transaction' });
  } finally {
    client.release();
  }
});

transactionsRouter.delete('/:transactionId', async (req, res) => {
  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(
      'UPDATE envelopes SET balance = balance + $1 WHERE id = $2',
      [req.transaction.amount, req.transaction.envelope_id]
    );

    await client.query('DELETE FROM transactions WHERE id = $1', [req.transaction.id]);

    await client.query('COMMIT');
    res.status(204).send();
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: 'Could not delete transaction' });
  } finally {
    client.release();
  }
});

module.exports = transactionsRouter;