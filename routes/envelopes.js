const express = require('express');
const db = require('../db');
const {validateEnvelope} = require('../middleware/validation');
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

module.exports = envelopesRouter;