const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/appError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ sub: user.id }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

async function register({ name, email, password }) {
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (trimmedName.length < 2 || trimmedName.length > 100) {
    throw new AppError('Name must be between 2 and 100 characters.', 400);
  }

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new AppError('Please enter a valid email address.', 400);
  }

  if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
    throw new AppError('Password must be between 6 and 128 characters.', 400);
  }

  const existingUser = await userRepository.findByEmail(normalizedEmail);
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const user = await userRepository.createUser({
    name: trimmedName,
    email: normalizedEmail,
    passwordHash,
  });

  const token = signToken(user);
  return { user, token };
}

async function login({ email, password }) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!EMAIL_REGEX.test(normalizedEmail) || typeof password !== 'string' || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const userRow = await userRepository.findByEmail(normalizedEmail);
  if (!userRow) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, userRow.password_hash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const user = {
    id: Number(userRow.id),
    name: userRow.name,
    email: userRow.email,
    createdAt: userRow.created_at,
  };

  const token = signToken(user);
  return { user, token };
}

async function getProfile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return user;
}

async function verifyTokenAndGetUser(token) {
  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError('Invalid or expired authentication token.', 401);
  }

  const user = await userRepository.findById(Number(decoded.sub));
  if (!user) {
    throw new AppError('Authentication token is no longer valid.', 401);
  }
  return user;
}

module.exports = {
  register,
  login,
  getProfile,
  verifyTokenAndGetUser,
};
