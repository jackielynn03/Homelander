const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER, 
    password: process.env.DB_PASS, 
    database: process.env.DB_NAME, 
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

pool.getConnection()
    .then(conn => { console.log("✅ Successfully connected to the 'vinhouse' MySQL database."); conn.release(); })
    .catch(err => console.error("❌ Failed to connect to database.", err));

module.exports = pool;