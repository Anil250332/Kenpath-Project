export const READING_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export const VALIDATION_MESSAGES = {
  VALUE_REQUIRED: 'Please enter a glucose value.',
  VALUE_RANGE: 'Value must be between 40 and 600 mg/dl.',
  FUTURE_DATE: 'Date cannot be in the future.',
  DATE_REQUIRED: 'Please select a valid date.',
  SLOT_REQUIRED: 'Please select a time slot.',
};

export function validateReadingForm({ date, slot, value }, today) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return VALIDATION_MESSAGES.DATE_REQUIRED;
  }
  if (today && date > today) {
    return VALIDATION_MESSAGES.FUTURE_DATE;
  }
  if (!READING_SLOTS.includes(slot)) {
    return VALIDATION_MESSAGES.SLOT_REQUIRED;
  }

  const rawValue = value === undefined || value === null ? '' : String(value).trim();
  if (rawValue === '') {
    return VALIDATION_MESSAGES.VALUE_REQUIRED;
  }
  if (!/^-?\d+$/.test(rawValue)) {
    return VALIDATION_MESSAGES.VALUE_RANGE;
  }

  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < 40 || parsed > 600) {
    return VALIDATION_MESSAGES.VALUE_RANGE;
  }

  return null;
}
