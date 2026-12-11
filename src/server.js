require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await testConnection();
    console.log('MySQL database connected successfully.');
  } catch (err) {
    console.warn(`Warning: Could not connect to MySQL on startup (${err.message}).`);
    console.warn('Server will still start, but database endpoints will return 503 until MySQL is configured and running.');
  }

  app.listen(PORT, () => {
    console.log(`Student Management REST API listening on http://localhost:${PORT}`);
  });
}

startServer();
