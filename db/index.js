// db/index.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});
//ssl is only needed in production. On Render, the app connects across the internet to Supabase, and Supabase requires SSL.

// Connection string is used when you use the url. you could also spell it all out like 
// new Pool({
//   host: 'localhost',
//   port: 5432,
//   user: 'marlaschevker',
//   password: 'PWGoesHere',
//   database: 'budget-api-full',
// });

module.exports = {
  query: (text, params) => pool.query(text, params), pool,
};