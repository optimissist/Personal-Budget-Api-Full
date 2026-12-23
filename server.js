const express = require('express');
const app = express();
require('dotenv').config();


app.use(express.json()); //express json middleware

app.get('/', (req, res) => {
    res.send('Welcome!');
})

// designate which PORT the server will listen on
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
