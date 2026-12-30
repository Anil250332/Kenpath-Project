const authService = require('../services/authService');
const AppError = require('../utils/appError');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    req.user = await authService.verifyTokenAndGetUser(token);
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  authenticate,
};
