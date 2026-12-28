import { env } from '../config/env.js';
import { query, testConnection } from '../config/db.js';
import { initializeDatabase } from './initDb.js';

async function setupNestNepalDatabase() {
  console.log('=== Nepal Pharma Times: Nest Nepal MySQL Database Setup ===');
  console.log(`Target Host     : ${env.db.host}:${env.db.port}`);
  console.log(`Target Database : ${env.db.database}`);
  console.log(`Target User     : ${env.db.user}`);

  if (!env.db.database || !env.db.user) {
    console.error('Error: DB_NAME and DB_USER must be set in server/.env.');
    process.exit(1);
  }

  await initializeDatabase();
  await testConnection();

  const tables = await query('SHOW TABLES');
  const tableKey = `Tables_in_${env.db.database}`;
  console.log(`\nVerified ${tables.length} tables in "${env.db.database}":`);
  for (const row of tables) {
    const tableName = row[tableKey] || Object.values(row)[0];
    const countRows = await query(`SELECT COUNT(*) AS count FROM \`${tableName}\``);
    console.log(`  - ${tableName} (${countRows[0]?.count ?? 0} rows)`);
  }

  console.log('\nDatabase setup and seeding completed successfully!');
  process.exit(0);
}

setupNestNepalDatabase().catch((err) => {
  console.error('\nDatabase setup failed:', err.message);
  console.error('Checklist for Nest Nepal cPanel MySQL:');
  console.error('  1. Create the database and MySQL user in cPanel -> MySQL Databases.');
  console.error('  2. Assign the user to the database with ALL PRIVILEGES.');
  console.error('  3. Update DB_HOST (usually localhost or 127.0.0.1), DB_NAME, DB_USER, and DB_PASSWORD in server/.env.');
  process.exit(1);
});
