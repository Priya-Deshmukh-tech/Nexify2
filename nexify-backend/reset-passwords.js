/**
 * Run this script ONCE after importing the database to set correct passwords.
 * Usage: node reset-passwords.js
 * This sets password "password123" for all demo accounts.
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function resetPasswords() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'nexify_db'
  });

  console.log('Connected to MySQL...');

  // Generate fresh hash for password123
  const hash = await bcrypt.hash('password123', 10);
  console.log('Generated hash:', hash);

  // Update all demo users
  const demoEmails = [
    'john@example.com',
    'alice@example.com',
    'bob@example.com',
    'sara@example.com',
    'mike@example.com'
  ];

  for (const email of demoEmails) {
    const [result] = await conn.execute(
      'UPDATE Users SET password_hash = ? WHERE email = ?',
      [hash, email]
    );
    if (result.affectedRows > 0) {
      console.log(`✅ Reset password for: ${email}`);
    } else {
      console.log(`⚠️  User not found: ${email}`);
    }
  }

  await conn.end();
  console.log('\n✅ All done! You can now login with password: password123');
}

resetPasswords().catch(console.error);
