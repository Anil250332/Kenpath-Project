const env = require('./config/env');
const app = require('./app');
const { ensureSchema } = require('./db/initDb');
const { closePool } = require('./db/pool');

let server = null;

async function ensureSchemaWithRetry(retries = 5, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await ensureSchema();
      return;
    } catch (err) {
      if (attempt === retries) throw err;
      console.warn(
        `Database connection attempt ${attempt}/${retries} failed (${err.message}). Retrying...`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function startServer() {
  await ensureSchemaWithRetry();

  server = app.listen(env.port, () => {
    console.log(`Sweety API listening on port ${env.port} (${env.nodeEnv})`);
  });
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closePool();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
