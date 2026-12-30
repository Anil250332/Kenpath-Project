const readingRepository = require('../repositories/readingRepository');
const AppError = require('../utils/appError');
const {
  MAX_READINGS_PER_DAY,
  MIN_GLUCOSE_VALUE,
  MAX_GLUCOSE_VALUE,
  VALIDATION_MESSAGES,
  duplicateSlotMessage,
  normalizeSlot,
} = require('../utils/constants');
const { isValidDateString } = require('../utils/dateUtils');

function validateReadingPayload({ date, slot, value }, effectiveToday) {
  if (!isValidDateString(date)) {
    throw new AppError(VALIDATION_MESSAGES.DATE_REQUIRED, 400, { field: 'date' });
  }

  if (date > effectiveToday) {
    throw new AppError(VALIDATION_MESSAGES.FUTURE_DATE, 400, { field: 'date' });
  }

  const normalizedSlot = normalizeSlot(slot);
  if (!normalizedSlot) {
    throw new AppError(VALIDATION_MESSAGES.SLOT_REQUIRED, 400, { field: 'slot' });
  }

  if (value === undefined || value === null || String(value).trim() === '') {
    throw new AppError(VALIDATION_MESSAGES.VALUE_REQUIRED, 400, { field: 'value' });
  }

  const rawStr = String(value).trim();
  if (!/^-?\d+$/.test(rawStr)) {
    throw new AppError(VALIDATION_MESSAGES.VALUE_RANGE, 400, { field: 'value' });
  }

  const parsedValue = Number(rawStr);
  if (
    !Number.isInteger(parsedValue) ||
    parsedValue < MIN_GLUCOSE_VALUE ||
    parsedValue > MAX_GLUCOSE_VALUE
  ) {
    throw new AppError(VALIDATION_MESSAGES.VALUE_RANGE, 400, { field: 'value' });
  }

  return {
    date,
    slot: normalizedSlot,
    value: parsedValue,
  };
}

async function listReadings(userId, filters = {}) {
  const page = Math.max(1, Number.parseInt(filters.page, 10) || 1);
  const rawLimit = Number.parseInt(filters.limit, 10) || 20;
  const limit = Math.min(100, Math.max(1, rawLimit));

  let normalizedSlot = null;
  if (filters.slot) {
    normalizedSlot = normalizeSlot(filters.slot);
    if (!normalizedSlot) {
      throw new AppError(VALIDATION_MESSAGES.SLOT_REQUIRED, 400, { field: 'slot' });
    }
  }

  for (const [key, val] of [
    ['date', filters.date],
    ['from', filters.from],
    ['to', filters.to],
  ]) {
    if (val && !isValidDateString(val)) {
      throw new AppError(`Invalid ${key} filter format. Expected YYYY-MM-DD.`, 400);
    }
  }

  const { items, total } = await readingRepository.findPaginatedByUser({
    userId,
    date: filters.date || null,
    from: filters.from || null,
    to: filters.to || null,
    slot: normalizedSlot,
    page,
    limit,
  });

  const totalPages = total === 0 ? 1 : Math.ceil(total / limit);

  return {
    readings: items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

async function createReading(userId, payload, effectiveToday) {
  const validated = validateReadingPayload(payload, effectiveToday);

  const existingForDate = await readingRepository.findByUserAndDate(
    userId,
    validated.date
  );

  if (existingForDate.length >= MAX_READINGS_PER_DAY) {
    throw new AppError(VALIDATION_MESSAGES.MAX_DAILY_READINGS, 400, {
      field: 'date',
    });
  }

  if (existingForDate.some((reading) => reading.slot === validated.slot)) {
    throw new AppError(duplicateSlotMessage(validated.slot), 409, {
      field: 'slot',
    });
  }

  return readingRepository.create({
    userId,
    date: validated.date,
    slot: validated.slot,
    value: validated.value,
  });
}

async function updateReading(userId, readingId, payload, effectiveToday) {
  const existing = await readingRepository.findById(readingId);
  if (!existing) {
    throw new AppError('Reading not found.', 404);
  }
  if (existing.userId !== userId) {
    throw new AppError('You do not have permission to edit this reading.', 403);
  }

  const mergedPayload = {
    date: Object.hasOwn(payload, 'date') ? payload.date : existing.date,
    slot: Object.hasOwn(payload, 'slot') ? payload.slot : existing.slot,
    value: Object.hasOwn(payload, 'value') ? payload.value : existing.value,
  };

  const validated = validateReadingPayload(mergedPayload, effectiveToday);

  const existingForDate = await readingRepository.findByUserAndDate(
    userId,
    validated.date
  );
  const othersOnDate = existingForDate.filter((r) => r.id !== existing.id);

  if (othersOnDate.length >= MAX_READINGS_PER_DAY) {
    throw new AppError(VALIDATION_MESSAGES.MAX_DAILY_READINGS, 400, {
      field: 'date',
    });
  }

  if (othersOnDate.some((r) => r.slot === validated.slot)) {
    throw new AppError(duplicateSlotMessage(validated.slot), 409, {
      field: 'slot',
    });
  }

  return readingRepository.update({
    id: readingId,
    userId,
    date: validated.date,
    slot: validated.slot,
    value: validated.value,
  });
}

async function deleteReading(userId, readingId) {
  const existing = await readingRepository.findById(readingId);
  if (!existing) {
    throw new AppError('Reading not found.', 404);
  }
  if (existing.userId !== userId) {
    throw new AppError('You do not have permission to delete this reading.', 403);
  }

  await readingRepository.remove({ id: readingId, userId });
  return { id: readingId };
}

module.exports = {
  validateReadingPayload,
  listReadings,
  createReading,
  updateReading,
  deleteReading,
};
