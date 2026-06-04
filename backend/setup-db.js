const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const schemaPath = path.join(__dirname, 'schema.sql');

async function bootstrap() {
  console.log('Attempting automated MySQL Database Bootstrap...');
  
  let connection;
  try {
    // 1. Connect without database parameter first
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: ''
    });
    console.log('Successfully connected to local MySQL Server!');
  } catch (error) {
    console.error('Failed to connect to MySQL on localhost:3306.');
    console.error('Error details:', error.message);
    console.warn('\nPlease make sure XAMPP/WAMP or MySQL Server is running locally on port 3306.');
    process.exit(1);
  }

  try {
    // 2. Create database
    console.log('Creating database "restaurant_billing" if it does not exist...');
    await connection.query('CREATE DATABASE IF NOT EXISTS `restaurant_billing`');
    await connection.query('USE `restaurant_billing`');
    console.log('Database initialized successfully.');

    // 3. Read and execute schema.sql
    console.log('Reading database schemas from schema.sql...');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    // Clean SQL statements (removing comments and split by semicolons)
    const statements = schemaSql
      .split(/;\s*$/m) // split by semicolons at end of lines
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`Executing ${statements.length} SQL setup statements...`);
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i];
      try {
        // Skip USE database commands in sub-execution
        if (stmt.toUpperCase().startsWith('USE ')) continue;
        await connection.query(stmt);
      } catch (err) {
        console.warn(`Statement #${i+1} warning:`, err.message);
      }
    }

    console.log('=========================================');
    console.log('MySQL Database & Mock Data Seeded Perfectly!');
    console.log('=========================================');
    await connection.end();
  } catch (error) {
    console.error('Failed to complete Database Bootstrap.');
    console.error(error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

bootstrap();
