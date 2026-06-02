const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'Tenson',
  database: 'eventdb'
});

client.connect()
  .then(() => {
    console.log('✅ Successfully connected to PostgreSQL!');
    console.log('Database: eventdb');
    return client.query('SELECT NOW() as current_time');
  })
  .then(result => {
    console.log('Server time:', result.rows[0].current_time);
    client.end();
  })
  .catch(err => {
    console.error('❌ Connection failed:', err.message);
    console.error('\nPossible issues:');
    console.error('1. PostgreSQL service is not running');
    console.error('2. Password "Tenson" is incorrect');
    console.error('3. Database "eventdb" does not exist');
    console.error('4. PostgreSQL is not installed properly');
    client.end();
  });