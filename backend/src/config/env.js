const dotenv = require('dotenv');

dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const JWT_SECRET =
  process.env.JWT_SECRET ||
  (NODE_ENV === 'production' ? '' : 'sweety-dev-secret-change-in-production');

if (NODE_ENV === 'production' && (!JWT_SECRET || JWT_SECRET.length < 16)) {
  throw new Error('JWT_SECRET must be set (at least 16 characters) in production.');
}

module.exports = {
  nodeEnv: NODE_ENV,
  isTest: NODE_ENV === 'test',
  port: Number(process.env.PORT) || 5000,
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/sweety',
  jwtSecret: JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  bcryptRounds: NODE_ENV === 'test' ? 4 : 10,
};
