import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ReadingForm from './ReadingForm';

describe('ReadingForm', () => {
  const TODAY = '2026-10-15';

  it('shows required error when glucose value is empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} today={TODAY} />);
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a glucose value.'
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows range error for out-of-range or decimal glucose values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} today={TODAY} />);
    const valueInput = screen.getByLabelText(/glucose value/i);
    const submitBtn = screen.getByRole('button', { name: /save reading/i });

    for (const invalidValue of ['39', '601', '120.5', 'abc']) {
      await user.clear(valueInput);
      await user.type(valueInput, invalidValue);
      await user.click(submitBtn);

      expect(screen.getByRole('alert')).toHaveTextContent(
        'Value must be between 40 and 600 mg/dl.'
      );
      expect(onSubmit).not.toHaveBeenCalled();
    }
  });

  it('shows error when selected date is in the future', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} today={TODAY} />);
    const dateInput = screen.getByLabelText(/date/i);
    const valueInput = screen.getByLabelText(/glucose value/i);

    await user.clear(dateInput);
    await user.type(dateInput, '2026-10-16');
    await user.type(valueInput, '120');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Date cannot be in the future.'
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid reading and clears value field after creation', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<ReadingForm onSubmit={onSubmit} today={TODAY} />);

    await user.selectOptions(screen.getByLabelText(/time slot/i), 'After lunch');
    const valueInput = screen.getByLabelText(/glucose value/i);
    await user.type(valueInput, '142');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        date: TODAY,
        slot: 'After lunch',
        value: 142,
      });
    });

    expect(valueInput).toHaveValue('');
  });

  it('surfaces backend duplicate-slot and max-4-per-day errors in alert banner', async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(
        new Error('You already have an After lunch reading for this date.')
      )
      .mockRejectedValueOnce(
        new Error('You can add only 4 readings per day.')
      );

    render(<ReadingForm onSubmit={onSubmit} today={TODAY} />);
    const valueInput = screen.getByLabelText(/glucose value/i);

    await user.selectOptions(screen.getByLabelText(/time slot/i), 'After lunch');
    await user.type(valueInput, '150');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You already have an After lunch reading for this date.'
    );

    await user.click(screen.getByRole('button', { name: /save reading/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You can add only 4 readings per day.'
    );
  });

  it('pre-fills values in edit mode and supports canceling', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onCancelEdit = vi.fn();

    render(
      <ReadingForm
        onSubmit={onSubmit}
        onCancelEdit={onCancelEdit}
        today={TODAY}
        editingReading={{
          id: 9,
          date: '2026-10-14',
          slot: 'After dinner',
          value: 165,
        }}
      />
    );

    expect(screen.getByLabelText(/date/i)).toHaveValue('2026-10-14');
    expect(screen.getByLabelText(/time slot/i)).toHaveValue('After dinner');
    expect(screen.getByLabelText(/glucose value/i)).toHaveValue('165');

    const valueInput = screen.getByLabelText(/glucose value/i);
    await user.clear(valueInput);
    await user.type(valueInput, '158');
    await user.click(screen.getByRole('button', { name: /update reading/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        date: '2026-10-14',
        slot: 'After dinner',
        value: 158,
      });
    });

    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancelEdit).toHaveBeenCalledTimes(1);
  });
});
