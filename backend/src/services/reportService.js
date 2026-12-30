const readingRepository = require('../repositories/readingRepository');
const AppError = require('../utils/appError');
const { getReportDateRanges, isValidDateString } = require('../utils/dateUtils');

function formatSummary(summaryRow, range) {
  const count = Number(summaryRow?.count || 0);
  if (count === 0) {
    return {
      startDate: range.startDate,
      endDate: range.endDate,
      highest: null,
      lowest: null,
      average: null,
      count: 0,
      isEmpty: true,
    };
  }

  const average = Math.round((Number(summaryRow.average) + Number.EPSILON) * 10) / 10;

  return {
    startDate: range.startDate,
    endDate: range.endDate,
    highest: Number(summaryRow.highest),
    lowest: Number(summaryRow.lowest),
    average,
    count,
    isEmpty: false,
  };
}

async function getReports(userId, selectedDateInput, effectiveToday) {
  const selectedDate = selectedDateInput || effectiveToday;
  if (!isValidDateString(selectedDate)) {
    throw new AppError('Please select a valid date (YYYY-MM-DD).', 400);
  }

  const ranges = getReportDateRanges(selectedDate);

  const [
    dailySummary,
    dailyReadings,
    mtdSummary,
    mtdReadings,
    monthlySummary,
    monthlyReadings,
  ] = await Promise.all([
    readingRepository.getSummaryByDateRange(
      userId,
      ranges.daily.startDate,
      ranges.daily.endDate
    ),
    readingRepository.findByUserAndDate(userId, selectedDate),
    readingRepository.getSummaryByDateRange(
      userId,
      ranges.monthToDate.startDate,
      ranges.monthToDate.endDate
    ),
    readingRepository.findByUserAndDateRange(
      userId,
      ranges.monthToDate.startDate,
      ranges.monthToDate.endDate
    ),
    readingRepository.getSummaryByDateRange(
      userId,
      ranges.monthly.startDate,
      ranges.monthly.endDate
    ),
    readingRepository.findByUserAndDateRange(
      userId,
      ranges.monthly.startDate,
      ranges.monthly.endDate
    ),
  ]);

  return {
    selectedDate,
    daily: {
      ...formatSummary(dailySummary, ranges.daily),
      readings: dailyReadings,
    },
    monthToDate: {
      ...formatSummary(mtdSummary, ranges.monthToDate),
      readings: mtdReadings,
    },
    monthly: {
      ...formatSummary(monthlySummary, ranges.monthly),
      readings: monthlyReadings,
    },
  };
}

module.exports = {
  getReports,
};
