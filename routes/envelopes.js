const express = require('express');
const db = require('../db');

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
})

module.exports = envelopesRouter;