require('dotenv').config();
const { Client } = require('pg');

const c = new Client({ connectionString: process.env.DATABASE_URL });
console.log('Connecting to:', process.env.DATABASE_URL);
c.connect()
  .then(() => c.query('select current_database() as db, version() as v'))
  .then((r) => {
    console.log(r.rows[0]);
    return c.end();
  })
  .catch((e) => console.error('ERR:', e.message));
