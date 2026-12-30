process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-sweety-suite';

const request = require('supertest');
const app = require('../src/app');
const { query } = require('../src/db/pool');
const { createTestDatabase } = require('./setupTestDb');

function addDays(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function getLocalToday() {
  const now = new Date();
  const yy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

async function registerUser(overrides = {}) {
  const payload = {
    name: 'Asha Verma',
    email: 'asha@example.com',
    password: 'Password123!',
    ...overrides,
  };
  return request(app).post('/api/auth/register').send(payload);
}

describe('Sweety API Integration (5-layer flow)', () => {
  beforeEach(() => {
    createTestDatabase();
  });

  describe('Auth & Isolation', () => {
    it('registers a user with bcrypt-hashed password, prevents duplicates, and logs in', async () => {
      const regRes = await registerUser();
      expect(regRes.status).toBe(201);
      expect(regRes.body.success).toBe(true);
      expect(regRes.body.data.user.email).toBe('asha@example.com');
      expect(regRes.body.data.user.password_hash).toBeUndefined();
      expect(regRes.body.data.token).toBeTruthy();

      const dbRow = await query('SELECT password_hash FROM users WHERE email = $1', [
        'asha@example.com',
      ]);
      expect(dbRow.rows[0].password_hash).not.toBe('Password123!');
      expect(dbRow.rows[0].password_hash.startsWith('$2')).toBe(true);

      const dupRes = await registerUser();
      expect(dupRes.status).toBe(409);

      const badLogin = await request(app).post('/api/auth/login').send({
        email: 'asha@example.com',
        password: 'wrong-password',
      });
      expect(badLogin.status).toBe(401);

      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'ASHA@example.com',
        password: 'Password123!',
      });
      expect(loginRes.status).toBe(200);
      expect(loginRes.body.data.token).toBeTruthy();

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginRes.body.data.token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.name).toBe('Asha Verma');
    });

    it('isolates readings strictly per user on view, edit, and delete', async () => {
      const userA = await registerUser({ email: 'usera@example.com' });
      const userB = await registerUser({ name: 'Ravi', email: 'userb@example.com' });
      const tokenA = userA.body.data.token;
      const tokenB = userB.body.data.token;
      const today = getLocalToday();

      const createRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ date: today, slot: 'Morning (fasting)', value: 105 });

      expect(createRes.status).toBe(201);
      const readingId = createRes.body.data.reading.id;

      const listB = await request(app)
        .get('/api/readings')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(listB.status).toBe(200);
      expect(listB.body.data.readings).toHaveLength(0);

      const editB = await request(app)
        .put(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ value: 120 });
      expect(editB.status).toBe(403);

      const deleteB = await request(app)
        .delete(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(deleteB.status).toBe(403);
    });
  });

  describe('Reading Validations & CRUD', () => {
    it('enforces all 5 glucose reading validation rules with exact messages', async () => {
      const reg = await registerUser();
      const token = reg.body.data.token;
      const today = getLocalToday();
      const tomorrow = addDays(today, 1);

      // 1. Value is required
      const emptyVal = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'Morning (fasting)', value: '' });
      expect(emptyVal.status).toBe(400);
      expect(emptyVal.body.message).toBe('Please enter a glucose value.');

      // 2. Whole number between 40 and 600
      for (const invalidVal of [39, 601, 120.5, 'abc']) {
        const rangeRes = await request(app)
          .post('/api/readings')
          .set('Authorization', `Bearer ${token}`)
          .send({ date: today, slot: 'Morning (fasting)', value: invalidVal });
        expect(rangeRes.status).toBe(400);
        expect(rangeRes.body.message).toBe('Value must be between 40 and 600 mg/dl.');
      }

      // 5. Date cannot be in the future
      const futureRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: tomorrow, slot: 'Morning (fasting)', value: 110 });
      expect(futureRes.status).toBe(400);
      expect(futureRes.body.message).toBe('Date cannot be in the future.');

      // Add After lunch reading, then test duplicate slot message
      const lunchRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'After lunch', value: 145 });
      expect(lunchRes.status).toBe(201);

      // 3. Only one reading per slot per day
      const dupSlotRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'After lunch', value: 150 });
      expect(dupSlotRes.status).toBe(409);
      expect(dupSlotRes.body.message).toBe(
        'You already have an After lunch reading for this date.'
      );

      // Fill remaining 3 slots for today (total 4)
      for (const [slot, val] of [
        ['Morning (fasting)', 96],
        ['After breakfast', 132],
        ['After dinner', 140],
      ]) {
        const res = await request(app)
          .post('/api/readings')
          .set('Authorization', `Bearer ${token}`)
          .send({ date: today, slot, value: val });
        expect(res.status).toBe(201);
      }

      // 4. Maximum 4 readings per day
      const fifthRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'Morning (fasting)', value: 100 });
      expect(fifthRes.status).toBe(400);
      expect(fifthRes.body.message).toBe('You can add only 4 readings per day.');

      // Boundary values 40 and 600 succeed
      const minBoundary = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: addDays(today, -2), slot: 'Morning (fasting)', value: 40 });
      expect(minBoundary.status).toBe(201);

      const maxBoundary = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: addDays(today, -2), slot: 'After breakfast', value: 600 });
      expect(maxBoundary.status).toBe(201);

      // Duplicate Morning (fasting) uses 'a' article
      const dupMorning = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: addDays(today, -2), slot: 'Morning (fasting)', value: 110 });
      expect(dupMorning.status).toBe(409);
      expect(dupMorning.body.message).toBe(
        'You already have a Morning (fasting) reading for this date.'
      );

      // Edit validation checks
      const blankEdit = await request(app)
        .put(`/api/readings/${maxBoundary.body.data.reading.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ value: '' });
      expect(blankEdit.status).toBe(400);
      expect(blankEdit.body.message).toBe('Please enter a glucose value.');

      const futureEdit = await request(app)
        .put(`/api/readings/${maxBoundary.body.data.reading.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ date: tomorrow });
      expect(futureEdit.status).toBe(400);
      expect(futureEdit.body.message).toBe('Date cannot be in the future.');

      const moveToFullDay = await request(app)
        .put(`/api/readings/${maxBoundary.body.data.reading.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'After dinner', value: 150 });
      expect(moveToFullDay.status).toBe(400);
      expect(moveToFullDay.body.message).toBe('You can add only 4 readings per day.');
    });

    it('reports healthy database connection on GET /api/health', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('ok');
      expect(res.body.data.database).toBe('connected');
    });

    it('supports editing, deleting, and paginated GET /readings', async () => {
      const reg = await registerUser();
      const token = reg.body.data.token;
      const today = getLocalToday();
      const yesterday = addDays(today, -1);

      const r1 = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: yesterday, slot: 'Morning (fasting)', value: 92 });
      const r2 = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: yesterday, slot: 'After dinner', value: 155 });
      const r3 = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'Morning (fasting)', value: 104 });

      expect(r1.status).toBe(201);
      expect(r2.status).toBe(201);
      expect(r3.status).toBe(201);

      const page1 = await request(app)
        .get('/api/readings?page=1&limit=2')
        .set('Authorization', `Bearer ${token}`);
      expect(page1.status).toBe(200);
      expect(page1.body.data.readings).toHaveLength(2);
      expect(page1.body.data.pagination).toEqual({
        page: 1,
        limit: 2,
        total: 3,
        totalPages: 2,
      });

      const editRes = await request(app)
        .put(`/api/readings/${r3.body.data.reading.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'After breakfast', value: 128 });
      expect(editRes.status).toBe(200);
      expect(editRes.body.data.reading.slot).toBe('After breakfast');
      expect(editRes.body.data.reading.value).toBe(128);

      const delRes = await request(app)
        .delete(`/api/readings/${r2.body.data.reading.id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(delRes.status).toBe(200);

      const afterList = await request(app)
        .get('/api/readings')
        .set('Authorization', `Bearer ${token}`);
      expect(afterList.body.data.pagination.total).toBe(2);
    });
  });

  describe('Reports', () => {
    it('returns empty states and exact Daily, Month-to-date, and Monthly stats rounded to 1 decimal', async () => {
      const reg = await registerUser();
      const token = reg.body.data.token;

      const emptyReport = await request(app)
        .get('/api/reports?date=2025-10-15')
        .set('Authorization', `Bearer ${token}`);
      expect(emptyReport.status).toBe(200);
      expect(emptyReport.body.data.daily.isEmpty).toBe(true);
      expect(emptyReport.body.data.daily.count).toBe(0);
      expect(emptyReport.body.data.daily.average).toBeNull();

      const readings = [
        { date: '2025-09-01', slot: 'Morning (fasting)', value: 90 },
        { date: '2025-09-15', slot: 'After lunch', value: 160 },
        { date: '2025-09-30', slot: 'After dinner', value: 140 },
        { date: '2025-10-01', slot: 'Morning (fasting)', value: 100 },
        { date: '2025-10-10', slot: 'After breakfast', value: 150 },
        { date: '2025-10-15', slot: 'After lunch', value: 151 },
        { date: '2025-10-15', slot: 'Morning (fasting)', value: 95 },
        { date: '2025-10-15', slot: 'After dinner', value: 140 },
      ];

      for (const item of readings) {
        const res = await request(app)
          .post('/api/readings')
          .set('Authorization', `Bearer ${token}`)
          .send(item);
        expect(res.status).toBe(201);
      }

      const reportRes = await request(app)
        .get('/api/reports?date=2025-10-15')
        .set('Authorization', `Bearer ${token}`);

      expect(reportRes.status).toBe(200);
      const { daily, monthToDate, monthly } = reportRes.body.data;

      expect(daily.startDate).toBe('2025-10-15');
      expect(daily.endDate).toBe('2025-10-15');
      expect(daily.highest).toBe(151);
      expect(daily.lowest).toBe(95);
      expect(daily.average).toBe(128.7);
      expect(daily.count).toBe(3);
      expect(daily.readings.map((r) => r.slot)).toEqual([
        'Morning (fasting)',
        'After lunch',
        'After dinner',
      ]);

      expect(monthToDate.startDate).toBe('2025-10-01');
      expect(monthToDate.endDate).toBe('2025-10-15');
      expect(monthToDate.highest).toBe(151);
      expect(monthToDate.lowest).toBe(95);
      expect(monthToDate.average).toBe(127.2);
      expect(monthToDate.count).toBe(5);

      expect(monthly.startDate).toBe('2025-09-01');
      expect(monthly.endDate).toBe('2025-09-30');
      expect(monthly.highest).toBe(160);
      expect(monthly.lowest).toBe(90);
      expect(monthly.average).toBe(130);
      expect(monthly.count).toBe(3);
    });
  });
});
