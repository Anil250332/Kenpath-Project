const readingService = require('../services/readingService');
const AppError = require('../utils/appError');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveEffectiveToday } = require('../utils/dateUtils');

function parsePositiveId(rawId, label = 'reading ID') {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
  return id;
}

async function listReadings(req, res, next) {
  try {
    const data = await readingService.listReadings(req.user.id, req.query || {});
    return sendSuccess(res, 200, 'Readings fetched successfully.', data);
  } catch (err) {
    return next(err);
  }
}

async function createReading(req, res, next) {
  try {
    const effectiveToday = resolveEffectiveToday(req.get('X-Client-Date'));
    const reading = await readingService.createReading(
      req.user.id,
      req.body || {},
      effectiveToday
    );
    return sendSuccess(res, 201, 'Reading added successfully.', { reading });
  } catch (err) {
    return next(err);
  }
}

async function updateReading(req, res, next) {
  try {
    const readingId = parsePositiveId(req.params.id);
    const effectiveToday = resolveEffectiveToday(req.get('X-Client-Date'));
    const reading = await readingService.updateReading(
      req.user.id,
      readingId,
      req.body || {},
      effectiveToday
    );
    return sendSuccess(res, 200, 'Reading updated successfully.', { reading });
  } catch (err) {
    return next(err);
  }
}

async function deleteReading(req, res, next) {
  try {
    const readingId = parsePositiveId(req.params.id);
    const result = await readingService.deleteReading(req.user.id, readingId);
    return sendSuccess(res, 200, 'Reading deleted successfully.', result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listReadings,
  createReading,
  updateReading,
  deleteReading,
};
