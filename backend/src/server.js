require('dotenv').config();
const { createApp } = require('./app');
const { runMigrations } = require('./db/init');

const PORT = Number(process.env.PORT) || 4000;

async function start() {
  try {
    await runMigrations();
    const app = createApp();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

