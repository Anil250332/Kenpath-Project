const READING_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

const SLOT_LOOKUP = {
  'morning (fasting)': 'Morning (fasting)',
  morning_fasting: 'Morning (fasting)',
  morning: 'Morning (fasting)',
  'after breakfast': 'After breakfast',
  after_breakfast: 'After breakfast',
  'after lunch': 'After lunch',
  after_lunch: 'After lunch',
  'after dinner': 'After dinner',
  after_dinner: 'After dinner',
};

const MAX_READINGS_PER_DAY = 4;
const MIN_GLUCOSE_VALUE = 40;
const MAX_GLUCOSE_VALUE = 600;

const VALIDATION_MESSAGES = {
  VALUE_REQUIRED: 'Please enter a glucose value.',
  VALUE_RANGE: 'Value must be between 40 and 600 mg/dl.',
  MAX_DAILY_READINGS: 'You can add only 4 readings per day.',
  FUTURE_DATE: 'Date cannot be in the future.',
  DATE_REQUIRED: 'Please select a valid date.',
  SLOT_REQUIRED:
    'Please select a valid time slot (Morning (fasting), After breakfast, After lunch, or After dinner).',
};

function duplicateSlotMessage(slot) {
  const article = slot.startsWith('After') ? 'an' : 'a';
  return `You already have ${article} ${slot} reading for this date.`;
}

function normalizeSlot(rawSlot) {
  if (typeof rawSlot !== 'string') return null;
  return SLOT_LOOKUP[rawSlot.trim().toLowerCase()] || null;
}

module.exports = {
  READING_SLOTS,
  MAX_READINGS_PER_DAY,
  MIN_GLUCOSE_VALUE,
  MAX_GLUCOSE_VALUE,
  VALIDATION_MESSAGES,
  duplicateSlotMessage,
  normalizeSlot,
};
