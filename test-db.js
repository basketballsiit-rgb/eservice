const mysql = require('mysql2/promise');

async function test() {
  console.log('Testing connection to 127.0.0.1...');
  try {
    const conn = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'root',
      password: '',
      connectTimeout: 5000,
    });
    console.log('Successfully connected to 127.0.0.1!');
    await conn.end();
  } catch (err) {
    console.error('Error connecting to 127.0.0.1:', err.message);
  }

  console.log('\nTesting connection to localhost...');
  try {
    const conn2 = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      connectTimeout: 5000,
    });
    console.log('Successfully connected to localhost!');
    await conn2.end();
  } catch (err) {
    console.error('Error connecting to localhost:', err.message);
  }
}

test();
