import app from './app.js';
import { env } from './config/env.js';
import { testConnection } from './config/db.js';
import { initializeDatabase } from './database/initDb.js';

async function startServer() {
  try {
    await initializeDatabase();
    await testConnection();
    console.log(`MySQL connected (${env.db.host}:${env.db.port}/${env.db.database})`);
  } catch (err) {
    console.error('MySQL initialization/connection error:', err.message);
    console.error(
      'Check server/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME) and ensure MySQL is running.'
    );
  }

  const server = app.listen(env.port, () => {
    console.log(`Nepal Pharma Times API server listening on http://localhost:${env.port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${env.port} is already in use. Stop the other server process (e.g. lsof -ti :${env.port} | xargs kill) or change PORT in server/.env.`
      );
      process.exit(1);
    }
    throw err;
  });
}

startServer();

