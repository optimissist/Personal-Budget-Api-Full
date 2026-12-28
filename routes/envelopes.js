const express = require('express');
const db = require('../db');
const {validateEnvelope, validateAmount} = require('../middleware/validation');
const envelopesRouter = express.Router();

const envelopesColumns = 'id, title, balance';

envelopesRouter.param('envelopeId', async (req, res, next, id) => {
  try {
    const envelopeId = Number(id);
    const result = await db.query('SELECT * FROM envelopes WHERE id = $1', [envelopeId]);

    if (result.rows.length === 0) {
      return res.status(404).send({ message: `Envelope ${id} not found` });
    }

    req.envelope = result.rows[0];
    next();
  } catch (err) {
    next(err);
  }
});

envelopesRouter.get('/', async (req, res) => {
    try {
        const results = await db.query(`select ${envelopesColumns} from envelopes order by id`)
        res.json(results.rows);
    } catch (err) {
        res.status(500).json({message: 'Could not load envelopes'})
    }
});

envelopesRouter.get('/:envelopeId',  (req, res) => {
  res.json(req.envelope);
});

envelopesRouter.post('/', validateEnvelope, async (req, res) => {
  const { title, balance } = req.body;

  try {
    const result = await db.query(
      'INSERT INTO envelopes (title, balance) VALUES ($1, $2) RETURNING *',
      [title, balance]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: `An envelope with that title already exists` });
    }
    res.status(500).json({ message: 'Could not create envelope' });
  }
});

envelopesRouter.put('/:envelopeId', validateEnvelope, async (req, res) => {
  const { title, balance } = req.body;

  try {
    const result = await db.query(
      'UPDATE envelopes SET title = $1, balance = $2 WHERE id = $3 RETURNING *',
      [title, balance, req.envelope.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: `An envelope with that title already exists` });
    }
    res.status(500).json({ message: 'Could not update envelope' });
  }
});

envelopesRouter.delete('/:envelopeId', async (req, res) => {
  try {
    await db.query('DELETE FROM envelopes WHERE id = $1', [req.envelope.id]);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Could not delete Envelope' });
  }
});

envelopesRouter.post('/transfers', validateAmount, async (req, res) => {
  const { from_envelope_id, to_envelope_id, amount } = req.body;

  if (from_envelope_id === to_envelope_id) {
    return res.status(400).json({ message: 'Envelopes must be different' });
  }

  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const fromResult = await client.query('SELECT * FROM envelopes WHERE id = $1 FOR UPDATE', [from_envelope_id]);
    const toResult = await client.query('SELECT * FROM envelopes WHERE id = $1 FOR UPDATE', [to_envelope_id]);

    if (fromResult.rows.length === 0 || toResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Envelope not found' });
    }

    if (amount > Number(fromResult.rows[0].balance)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Not enough money in that envelope' });
    }

    const updatedFrom = await client.query(
      'UPDATE envelopes SET balance = balance - $1 WHERE id = $2 RETURNING *',
      [amount, from_envelope_id]
    );
    const updatedTo = await client.query(
      'UPDATE envelopes SET balance = balance + $1 WHERE id = $2 RETURNING *',
      [amount, to_envelope_id]
    );

    await client.query('COMMIT');
    res.status(201).json({ from: updatedFrom.rows[0], to: updatedTo.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: 'Could not complete transfer' });
  } finally {
    client.release();
  }
});

module.exports = envelopesRouter;