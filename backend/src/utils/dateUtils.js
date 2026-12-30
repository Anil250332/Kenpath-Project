function pad2(num) {
  return String(num).padStart(2, '0');
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() + 1 === month &&
    utc.getUTCDate() === day
  );
}

function formatLocalDate(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function formatUtcDate(date) {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

function resolveEffectiveToday(clientDate) {
  if (isValidDateString(clientDate)) {
    const nowMs = Date.now();
    const minEarthDate = formatUtcDate(new Date(nowMs - 12 * 60 * 60 * 1000));
    const maxEarthDate = formatUtcDate(new Date(nowMs + 14 * 60 * 60 * 1000));
    if (clientDate >= minEarthDate && clientDate <= maxEarthDate) {
      return clientDate;
    }
  }
  return formatLocalDate(new Date());
}

function normalizeDbDate(val) {
  if (!val) return null;
  if (typeof val === 'string') return val.slice(0, 10);
  if (val instanceof Date) return formatUtcDate(val);
  return String(val).slice(0, 10);
}

function getReportDateRanges(selectedDate) {
  const [year, month] = selectedDate.split('-').map(Number);

  const monthToDateStart = `${year}-${pad2(month)}-01`;
  const prevMonthLast = new Date(Date.UTC(year, month - 1, 0));
  const prevYear = prevMonthLast.getUTCFullYear();
  const prevMonth = prevMonthLast.getUTCMonth() + 1;
  const prevLastDay = prevMonthLast.getUTCDate();

  return {
    daily: {
      startDate: selectedDate,
      endDate: selectedDate,
    },
    monthToDate: {
      startDate: monthToDateStart,
      endDate: selectedDate,
    },
    monthly: {
      startDate: `${prevYear}-${pad2(prevMonth)}-01`,
      endDate: `${prevYear}-${pad2(prevMonth)}-${pad2(prevLastDay)}`,
    },
  };
}

module.exports = {
  isValidDateString,
  formatLocalDate,
  resolveEffectiveToday,
  normalizeDbDate,
  getReportDateRanges,
};
