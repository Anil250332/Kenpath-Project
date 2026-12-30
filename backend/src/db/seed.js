const bcrypt = require('bcrypt');
const env = require('../config/env');
const { query, closePool } = require('./pool');
const { ensureSchema } = require('./initDb');
const { formatLocalDate, getReportDateRanges } = require('../utils/dateUtils');

function buildDateInMonth(yearMonthPrefix, day) {
  return `${yearMonthPrefix}-${String(day).padStart(2, '0')}`;
}

async function upsertDemoPatient({ name, email, password }) {
  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    return Number(existing.rows[0].id);
  }
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const res = await query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [name, email, passwordHash]
  );
  return Number(res.rows[0].id);
}

async function seed() {
  await ensureSchema();

  const patientId = await upsertDemoPatient({
    name: 'Asha Verma',
    email: 'asha@sweety.app',
    password: 'Password123!',
  });

  const today = formatLocalDate(new Date());
  const ranges = getReportDateRanges(today);
  const prevPrefix = ranges.monthly.startDate.slice(0, 7);
  const currPrefix = ranges.monthToDate.startDate.slice(0, 7);
  const todayDay = Number(today.slice(8, 10));

  const sampleReadings = [
    { date: buildDateInMonth(prevPrefix, 3), slot: 'Morning (fasting)', value: 104 },
    { date: buildDateInMonth(prevPrefix, 3), slot: 'After lunch', value: 152 },
    { date: buildDateInMonth(prevPrefix, 6), slot: 'Morning (fasting)', value: 101 },
    { date: buildDateInMonth(prevPrefix, 6), slot: 'After breakfast', value: 135 },
    { date: buildDateInMonth(prevPrefix, 10), slot: 'Morning (fasting)', value: 98 },
    { date: buildDateInMonth(prevPrefix, 10), slot: 'After breakfast', value: 138 },
    { date: buildDateInMonth(prevPrefix, 10), slot: 'After dinner', value: 146 },
    { date: buildDateInMonth(prevPrefix, 14), slot: 'Morning (fasting)', value: 106 },
    { date: buildDateInMonth(prevPrefix, 14), slot: 'After lunch', value: 154 },
    { date: buildDateInMonth(prevPrefix, 14), slot: 'After dinner', value: 142 },
    { date: buildDateInMonth(prevPrefix, 18), slot: 'Morning (fasting)', value: 111 },
    { date: buildDateInMonth(prevPrefix, 18), slot: 'After lunch', value: 164 },
    { date: buildDateInMonth(prevPrefix, 22), slot: 'After breakfast', value: 141 },
    { date: buildDateInMonth(prevPrefix, 22), slot: 'After dinner', value: 137 },
    { date: buildDateInMonth(prevPrefix, 25), slot: 'Morning (fasting)', value: 95 },
    { date: buildDateInMonth(prevPrefix, 25), slot: 'After dinner', value: 134 },
  ];

  const mtdSamples = [
    { day: 1, slot: 'Morning (fasting)', value: 102 },
    { day: 1, slot: 'After lunch', value: 149 },
    { day: 5, slot: 'Morning (fasting)', value: 96 },
    { day: 5, slot: 'After breakfast', value: 132 },
    { day: 12, slot: 'Morning (fasting)', value: 108 },
    { day: 12, slot: 'After dinner', value: 158 },
  ];

  for (const item of mtdSamples) {
    if (item.day < todayDay) {
      sampleReadings.push({
        date: buildDateInMonth(currPrefix, item.day),
        slot: item.slot,
        value: item.value,
      });
    }
  }

  sampleReadings.push(
    { date: today, slot: 'Morning (fasting)', value: 99 },
    { date: buildDateInMonth(currPrefix, todayDay), slot: 'After breakfast', value: 136 },
    { date: today, slot: 'After lunch', value: 144 }
  );

  for (const r of sampleReadings) {
    await query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
      [patientId, r.date, r.slot, r.value]
    );
  }

  console.log('Seeded demo patient: asha@sweety.app / Password123!');
}

if (require.main === module) {
  seed()
    .then(() => closePool())
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seed };
