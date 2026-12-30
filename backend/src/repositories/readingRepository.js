const { query } = require('../db/pool');
const { normalizeDbDate } = require('../utils/dateUtils');

const SLOT_ORDER_SQL = `CASE slot
  WHEN 'Morning (fasting)' THEN 1
  WHEN 'After breakfast' THEN 2
  WHEN 'After lunch' THEN 3
  WHEN 'After dinner' THEN 4
  ELSE 5
END`;

function mapReadingRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    date: normalizeDbDate(row.reading_date),
    slot: row.slot,
    value: Number(row.value),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function findPaginatedByUser({
  userId,
  date,
  from,
  to,
  slot,
  page = 1,
  limit = 20,
}) {
  const conditions = ['user_id = $1'];
  const params = [userId];

  if (date) {
    params.push(date);
    conditions.push(`reading_date = $${params.length}`);
  }
  if (from) {
    params.push(from);
    conditions.push(`reading_date >= $${params.length}`);
  }
  if (to) {
    params.push(to);
    conditions.push(`reading_date <= $${params.length}`);
  }
  if (slot) {
    params.push(slot);
    conditions.push(`slot = $${params.length}`);
  }

  const whereClause = conditions.join(' AND ');
  const countResult = await query(
    `SELECT COUNT(*) AS total FROM readings WHERE ${whereClause}`,
    params
  );
  const total = Number(countResult.rows[0]?.total || 0);

  const offset = (page - 1) * limit;
  const listParams = [...params, limit, offset];
  const listResult = await query(
    `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE ${whereClause}
     ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
    listParams
  );

  return {
    items: listResult.rows.map(mapReadingRow),
    total,
  };
}

async function findById(id) {
  const result = await query(
    `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE id = $1`,
    [id]
  );
  return mapReadingRow(result.rows[0]);
}

async function findByUserAndDate(userId, date) {
  const result = await query(
    `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE user_id = $1 AND reading_date = $2
     ORDER BY ${SLOT_ORDER_SQL} ASC`,
    [userId, date]
  );
  return result.rows.map(mapReadingRow);
}

async function create({ userId, date, slot, value }) {
  const result = await query(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, reading_date, slot, value, created_at, updated_at`,
    [userId, date, slot, value]
  );
  return mapReadingRow(result.rows[0]);
}

async function update({ id, userId, date, slot, value }) {
  const result = await query(
    `UPDATE readings
     SET reading_date = $3, slot = $4, value = $5, updated_at = NOW()
     WHERE id = $1 AND user_id = $2
     RETURNING id, user_id, reading_date, slot, value, created_at, updated_at`,
    [id, userId, date, slot, value]
  );
  return mapReadingRow(result.rows[0]);
}

async function remove({ id, userId }) {
  const result = await query(
    `DELETE FROM readings
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [id, userId]
  );
  return result.rows[0] ? { id: Number(result.rows[0].id) } : null;
}

async function findByUserAndDateRange(userId, startDate, endDate) {
  const result = await query(
    `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3
     ORDER BY reading_date ASC, ${SLOT_ORDER_SQL} ASC`,
    [userId, startDate, endDate]
  );
  return result.rows.map(mapReadingRow);
}

async function getSummaryByDateRange(userId, startDate, endDate) {
  const result = await query(
    `SELECT
       COUNT(*) AS count,
       MAX(value) AS highest,
       MIN(value) AS lowest,
       AVG(value) AS average
     FROM readings
     WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3`,
    [userId, startDate, endDate]
  );
  return result.rows[0];
}

module.exports = {
  findPaginatedByUser,
  findById,
  findByUserAndDate,
  create,
  update,
  remove,
  findByUserAndDateRange,
  getSummaryByDateRange,
};
