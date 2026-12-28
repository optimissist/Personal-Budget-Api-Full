const validateEnvelope = (req, res, next) => {
  const { title, balance } = req.body;

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).send({ message: 'title must be a non-empty string' });
  }

  if (typeof balance !== 'number' || balance < 0) {
    return res.status(400).send({ message: 'balance must be a number that is 0 or more' });
  }

  next();
};

const validateAmount = (req, res, next) => {
    const {amount} = req.body;

    if (typeof amount !== 'number' || amount <= 0) {
        return res.status(400).send({message: 'amount must be a number greater than 0'})
    }

    next();
}

const validateTransaction = (req, res, next) => {
    const {envelope_id, recipient, date} = req.body;
       if (!Number.isInteger(envelope_id)) {
    return res.status(400).send({ message: 'envelope_id must be a whole number' });
  }

    if (typeof recipient !== 'string' || recipient.trim() === '') {
    return res.status(400).send({ message: 'recipient must be a non-empty string' });
  }

  if (date !== undefined && isNaN(Date.parse(date))) {
    return res.status(400).send({ message: 'date must be a valid date' });
  }
     next();
}

const validateTransactionUpdate = (req, res, next) => {
const {recipient, date} = req.body;

  
  if (recipient !== undefined && (typeof recipient !== 'string' || recipient.trim() === '')) {
    return res.status(400).send({ message: 'recipient must be a non-empty string' });
  }

  if (date !== undefined && isNaN(Date.parse(date))) {
    return res.status(400).send({ message: 'date must be a valid date' });
  }

  next();
};

module.exports = {validateEnvelope, validateAmount, validateTransaction, validateTransactionUpdate}