# Sweety — Blood Glucose Tracker

Sweety is a personal blood glucose tracker. Users can record up to four readings per day and review daily, month-to-date, and previous-month reports.

![Sweety dashboard showing a seeded daily glucose log and reading history](docs/screenshots/readings.png)

[Landing page](docs/screenshots/landing.png) · [Mobile landing page](docs/screenshots/mobile-landing.png) · [Glucose reports](docs/screenshots/reports.png)

[Watch the demo recording (MP4, 1:49)](docs/sweety-demo.mp4)

## Tech Stack

- **Backend:** Node.js, Express 5, PostgreSQL (`pg`), bcrypt, JWT, Helmet, CORS, Rate Limiting
- **Frontend:** React 19, Vite, Tailwind CSS, Recharts, Lucide Icons
- **Testing:** Vitest, Supertest, `pg-mem`, React Testing Library, jsdom

---

## Five-Layered Backend Architecture

All backend requests follow a strict five-layer flow:

```text
HTTP Request
   │
   ▼
1. Routes        (backend/src/routes/)        — Endpoint definitions & JWT auth middleware
   │
   ▼
2. Controller    (backend/src/controllers/)   — Request parsing, try/catch, standard JSON responses
   │
   ▼
3. Service       (backend/src/services/)      — Business rules, validations, bcrypt/JWT, report math
   │
   ▼
4. Repository    (backend/src/repositories/)  — Parameterized PostgreSQL queries only
   │
   ▼
5. Database      (backend/src/db/)            — pg Pool, schema.sql constraints, init & seed scripts
```

---

## Features & Validation Rules

### Required Features
1. **Sign up & Log in**
   - Register with `name`, `email`, and `password` (stored hashed with `bcrypt`), then log in.
   - All readings and reports are strictly scoped to the logged-in user.
2. **Add, View, Edit & Delete Readings**
   - Fields: `date` (`YYYY-MM-DD`), `slot` (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`), and `value` (`mg/dl`).
   - Enforced on both frontend and backend (plus PostgreSQL `CHECK` and `UNIQUE` constraints):
     - Value required → `"Please enter a glucose value."`
     - Whole number 40–600 → `"Value must be between 40 and 600 mg/dl."`
     - One reading per slot per day → `"You already have a/an <Slot> reading for this date."`
     - Maximum 4 readings per day → `"You can add only 4 readings per day."`
     - No future dates → `"Date cannot be in the future."`
3. **Reports**
   - **Daily:** Selected date, listing each reading with its slot.
   - **Month-to-date:** 1st of the selected date's month through the selected date.
   - **Monthly:** The complete previous calendar month (handles year boundaries and leap years).
   - Each report displays highest, lowest, average (rounded to 1 decimal), reading count, and a friendly empty state.

### Selected Bonus Tasks Included
- **Pagination** on `GET /api/readings?page=1&limit=20` with UI pagination controls.
- **Line chart** (`Recharts`) displaying readings over the month on the Reports page.
- **Frontend tests** with React Testing Library covering the reading form, readings list, and account flow.

---

## Local setup

Clone the repository and open the project folder:

```bash
git clone https://github.com/Anil250332/Kenpath-Project.git
cd Kenpath-Project
```

### Prerequisites

- Node.js 22 LTS (22.13 or newer in the 22.x series) or Node.js 24 LTS
- PostgreSQL 14 or newer

### 1. Set up PostgreSQL

Start PostgreSQL and create a database named `sweety` using a role with permission to create databases. For a local installation with the default `postgres` role, run:

```bash
createdb -h localhost -p 5432 -U postgres sweety
```

You can also create the database in pgAdmin. Use the database name, host, port, and PostgreSQL credentials from your installation in `DATABASE_URL`.

If you have Docker, you can start just PostgreSQL from the project root and continue with the backend and frontend instructions below:

```bash
docker compose up -d --wait postgres
```

The Compose database uses the local development values in `backend/.env.example` by default.

### 2. Start the backend

From the repository root, run:

```bash
cd backend
cp .env.example .env
npm ci
```

On Windows PowerShell, use `Copy-Item .env.example .env` for the copy step. Set `DATABASE_URL` and replace the example `JWT_SECRET` in `backend/.env`. Then run:

```bash
npm run db:init
npm run db:seed
npm run dev
```

The seed command is optional and adds a demo account with sample readings for today, the current month, and the previous month. Log in with `asha@sweety.app` and `Password123!`, or create your own account. Check the API and database connection at [the health endpoint](http://localhost:5000/api/health).

### 3. Start the frontend

Open a second terminal at the repository root and run:

```bash
cd frontend
npm ci --legacy-peer-deps
npm run dev
```

Open [Sweety in your browser](http://localhost:5173). The Vite development server forwards `/api` to the backend on port 5000. To point the frontend at a different backend, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

The backend example lists the database URL, JWT settings, runtime mode, port, and allowed frontend origin. The frontend example lists the optional API URL. Keep the configured `.env` files local.

---

## Running Tests

The backend tests use an in-memory database, so the test suites can run without a separate PostgreSQL server. To smoke-test the full app, start the local database, seed it, and log in with the demo account. The screenshots above come from the app running against PostgreSQL 16 with the seeded data.

### Backend Tests (Vitest + Supertest + `pg-mem`)
```bash
cd backend
npm test
```

### Frontend Tests, Lint & Build
```bash
cd frontend
npm test
npm run lint
npm run build
```

---

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | API & database connectivity check |
| `POST` | `/api/auth/register` | Public | Register account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Log in and receive JWT |
| `GET` | `/api/auth/me` | Bearer | Current user profile |
| `GET` | `/api/readings` | Bearer | Paginated user readings (`?page=1&limit=20`) |
| `POST` | `/api/readings` | Bearer | Add a glucose reading |
| `PUT` / `PATCH` | `/api/readings/:id` | Bearer | Edit an owned reading |
| `DELETE` | `/api/readings/:id` | Bearer | Delete an owned reading |
| `GET` | `/api/reports?date=YYYY-MM-DD` | Bearer | Daily, Month-to-date, and Monthly reports |

---

## Notes

### Assumptions

- Readings use calendar dates without a time of day. The frontend sends its local date in `X-Client-Date`. The backend accepts it within the calendar dates currently possible across UTC−12 to UTC+14, and falls back to the server's date otherwise.
- Each day has four fixed slots. If all four are filled, attempting to add another reading returns the daily-limit message before the duplicate-slot message.
- Registration creates the account and switches the dialog to Log in, where the user signs in explicitly.

### Improvements with more time

- Run the API integration suite against a disposable PostgreSQL instance in CI alongside the in-memory tests.
- Store a timezone preference on each account so the future-date check uses a consistent date for that user.
- Show a retry action when the readings list fails to load.
