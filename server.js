const express = require('express');
const app = express();
require('dotenv').config();

const swaggerUi = require('swagger-ui-express');
const yaml = require('yamljs');
const trackerSpec = yaml.load('./docs/openapi.yaml');

const envelopesRouter = require('./routes/envelopes.js');
const transactionsRouter = require('./routes/transactions.js');

app.use(express.json()); //express json middleware

app.get('/', (req, res) => {
    res.send('Welcome!');
})


app.use('/envelopes', envelopesRouter);
app.use('/transactions', transactionsRouter);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(trackerSpec));

app.use((req, res) => {
  res.status(404).json({ message: `No route for ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {

  // Errors from Express itself (like bad JSON) carry their own status; anything else is treated as a server problem
  const status = err.status || 500;
console.error(err);
  res.status(status).json({
    message: status === 500 ? 'Something went wrong on the server' : err.message,
  });
});

// designate which PORT the server will listen on
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
