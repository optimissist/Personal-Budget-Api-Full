const express = require('express');
const db = require('../db');

const envelopesRouter = express.Router();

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


module.exports = envelopesRouter;