const authService = require('../services/authService');
const { sendSuccess } = require('../utils/apiResponse');

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    const result = await authService.register({ name, email, password });
    return sendSuccess(res, 201, 'Account created successfully.', result);
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const result = await authService.login({ email, password });
    return sendSuccess(res, 200, 'Logged in successfully.', result);
  } catch (err) {
    return next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    const user = await authService.getProfile(req.user.id);
    return sendSuccess(res, 200, 'Profile fetched successfully.', { user });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  getProfile,
};
