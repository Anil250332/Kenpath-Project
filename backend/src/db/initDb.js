const fs = require('fs');
const path = require('path');
const { query, closePool } = require('./pool');

async function ensureSchema() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await query(sql);
}

if (require.main === module) {
  ensureSchema()
    .then(() => {
      console.log('Database schema initialized successfully.');
      return closePool();
    })
    .catch((err) => {
      console.error('Failed to initialize database schema:', err.message);
      process.exit(1);
    });
}

module.exports = {
  ensureSchema,
};
