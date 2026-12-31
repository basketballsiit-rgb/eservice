const mysql = require('mysql2/promise');

async function test() {
  console.log('Testing localhost...');
  try {
    const c1 = await mysql.createConnection({ host: 'localhost', user: 'root', password: '' });
    console.log('localhost SUCCESS');
    await c1.end();
  } catch(e) {
    console.log('localhost FAILED:', e.message);
  }

  console.log('Testing 127.0.0.1...');
  try {
    const c2 = await mysql.createConnection({ host: '127.0.0.1', user: 'root', password: '' });
    console.log('127.0.0.1 SUCCESS');
    await c2.end();
  } catch(e) {
    console.log('127.0.0.1 FAILED:', e.message);
  }
}

test();
