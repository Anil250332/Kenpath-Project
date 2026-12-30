const reportService = require('../services/reportService');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveEffectiveToday } = require('../utils/dateUtils');

async function getReports(req, res, next) {
  try {
    const effectiveToday = resolveEffectiveToday(req.get('X-Client-Date'));
    const selectedDate = req.query?.date || effectiveToday;
    const reports = await reportService.getReports(
      req.user.id,
      selectedDate,
      effectiveToday
    );
    return sendSuccess(res, 200, 'Reports generated successfully.', reports);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getReports,
};
