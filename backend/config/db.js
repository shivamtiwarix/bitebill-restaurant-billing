const mysql = require('mysql2/promise');
require('dotenv').config();

// Create the connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'restaurant_billing',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection on load
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL Database Connected Successfully to:', process.env.DB_NAME || 'restaurant_billing');
    connection.release();
  } catch (error) {
    console.error('Database connection failed! Error details:');
    console.error(error.message);
    console.warn('\nPlease ensure your MySQL server is running locally on port 3306 and the database "restaurant_billing" is created by importing "backend/schema.sql".');
  }
})();

module.exports = pool;
