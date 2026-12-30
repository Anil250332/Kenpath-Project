const { Pool, types } = require('pg');
const env = require('../config/env');

// Return PostgreSQL DATE (OID 1082) as 'YYYY-MM-DD' strings to avoid local-TZ date shifts.
types.setTypeParser(1082, (val) => val);

let activePool = null;

function createDefaultPool() {
  return new Pool({
    connectionString: env.databaseUrl,
  });
}

function getPool() {
  if (!activePool) {
    activePool = createDefaultPool();
  }
  return activePool;
}

function setPool(customPool) {
  activePool = customPool;
}

async function query(text, params = []) {
  return getPool().query(text, params);
}

async function checkHealth() {
  await query('SELECT 1');
}

async function closePool() {
  if (activePool && typeof activePool.end === 'function') {
    await activePool.end();
    activePool = null;
  }
}

module.exports = {
  getPool,
  setPool,
  query,
  checkHealth,
  closePool,
};
