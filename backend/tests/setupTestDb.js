const fs = require('fs');
const path = require('path');
const { newDb } = require('pg-mem');
const { setPool } = require('../src/db/pool');

function createTestDatabase() {
  const mem = newDb({ autoCreateForeignKeyIndices: true });
  const schemaPath = path.join(__dirname, '..', 'src', 'db', 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  mem.public.none(schemaSql);

  const { Pool } = mem.adapters.createPg();
  const pool = new Pool();
  setPool(pool);

  return { mem, pool };
}

module.exports = {
  createTestDatabase,
};
