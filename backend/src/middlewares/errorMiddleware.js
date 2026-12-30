const env = require('../config/env');
const AppError = require('../utils/appError');
const { sendError } = require('../utils/apiResponse');

function notFoundHandler(req, res, next) {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found.`, 404));
}

function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.details);
  }

  if (err?.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Invalid JSON request body.');
  }

  if (err?.code === '23505') {
    const detail = String(err.detail || err.message || '');
    if (detail.includes('email')) {
      return sendError(res, 409, 'An account with this email already exists.');
    }
    return sendError(res, 409, 'A reading for this date and slot already exists.');
  }

  if (err?.code === '23514' || err?.code === '22P02') {
    return sendError(res, 400, 'Invalid input data provided.');
  }

  if (!env.isTest) {
    console.error('Unhandled error:', err);
  }

  const message =
    env.nodeEnv === 'production'
      ? 'Internal server error.'
      : err.message || 'Internal server error.';

  return sendError(res, 500, message);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
