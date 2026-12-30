import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ReadingsList from './ReadingsList';

describe('ReadingsList pagination', () => {
  const sampleReadings = [
    { id: 1, date: '2026-10-15', slot: 'Morning (fasting)', value: 102 },
    { id: 2, date: '2026-10-15', slot: 'After lunch', value: 144 },
  ];

  it('displays pagination summary, page buttons, and handles page & limit changes', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const onLimitChange = vi.fn();

    render(
      <ReadingsList
        readings={sampleReadings}
        pagination={{ page: 1, limit: 20, total: 25, totalPages: 2 }}
        loading={false}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText(/1–20/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: '2' }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    await user.selectOptions(screen.getByLabelText(/rows per page/i), '10');
    expect(onLimitChange).toHaveBeenCalledWith(10);
  });
});
