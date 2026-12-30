import { useState } from 'react';
import { PlusCircle, Save, X } from 'lucide-react';
import { getLocalToday } from '../utils/dateUtils';
import { READING_SLOTS, validateReadingForm } from '../utils/validation';

export default function ReadingForm({
  onSubmit,
  editingReading = null,
  initialSlot = READING_SLOTS[0],
  onCancelEdit,
  today = getLocalToday(),
}) {
  const isEditing = Boolean(editingReading);
  const [date, setDate] = useState(editingReading?.date || today);
  const [slot, setSlot] = useState(editingReading?.slot || initialSlot);
  const [value, setValue] = useState(
    editingReading ? String(editingReading.value) : ''
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const validationError = validateReadingForm({ date, slot, value }, today);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        date,
        slot,
        value: Number(String(value).trim()),
      });
      if (!isEditing) {
        setValue('');
      }
    } catch (err) {
      setError(err.message || 'Unable to save reading.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2>{isEditing ? 'Edit reading' : 'Add a reading'}</h2>
          <p className="muted-text">
            {isEditing
              ? 'Update the date, slot, or glucose reading below.'
              : 'Enter your blood sugar level for one of the 4 daily slots.'}
          </p>
        </div>
        {isEditing && onCancelEdit && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancelEdit}
          >
            <X size={15} />
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-form" noValidate>
        <div className="field">
          <label htmlFor="reading-date">Date</label>
          <input
            id="reading-date"
            type="date"
            max={today}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (error) setError('');
            }}
          />
          <span className="field-hint">Today or any previous date</span>
        </div>

        <div className="field">
          <label htmlFor="reading-slot">Time slot</label>
          <select
            id="reading-slot"
            value={slot}
            onChange={(e) => {
              setSlot(e.target.value);
              if (error) setError('');
            }}
          >
            {READING_SLOTS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span className="field-hint">1 reading allowed per slot each day</span>
        </div>

        <div className="field">
          <label htmlFor="reading-value">Glucose value (mg/dl)</label>
          <input
            id="reading-value"
            type="text"
            inputMode="numeric"
            placeholder="e.g. 120"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError('');
            }}
          />
          <span className="field-hint">Enter a whole number between 40 and 600</span>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting}
        >
          {isEditing ? <Save size={16} /> : <PlusCircle size={16} />}
          {submitting
            ? 'Saving...'
            : isEditing
              ? 'Update reading'
              : 'Save reading'}
        </button>
      </form>
    </section>
  );
}
