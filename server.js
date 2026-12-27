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

// designate which PORT the server will listen on
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
