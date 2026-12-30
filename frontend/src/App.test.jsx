import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from './App';

if (!HTMLDialogElement.prototype.showModal) {
  Object.assign(HTMLDialogElement.prototype, {
    showModal() { this.open = true; },
    close() { this.open = false; },
  });
}

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn());
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
  localStorage.clear();
});

it('opens signup in a dialog over the landing page and closes it', async () => {
  const user = userEvent.setup();
  render(<App />);

  expect(screen.getByRole('heading', { name: /track your glucose/i })).toBeVisible();
  await user.click(screen.getAllByRole('link', { name: /create an account/i })[0]);

  expect(await screen.findByRole('dialog', { name: 'Create your account' })).toBeVisible();
  expect(await screen.findByLabelText('Full name')).toBeVisible();
  expect(screen.getByRole('tab', { name: 'Sign up', selected: true })).toBeVisible();

  await user.click(screen.getByRole('button', { name: 'Close dialog' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /track your glucose/i })).toBeVisible();
});

it('opens login from the landing page and shows the dashboard after authentication', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url) => ({
    ok: true,
    json: async () => ({
      data: url.endsWith('/auth/login')
        ? { user: { name: 'Asha' }, token: 'demo-token' }
        : { readings: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 1 } },
    }),
  })));
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getAllByRole('link', { name: 'Log in' })[0]);
  expect(await screen.findByRole('dialog', { name: 'Log in to Sweety' })).toBeVisible();
  await user.type(await screen.findByLabelText('Email address'), 'asha@example.com');
  await user.type(screen.getByLabelText('Password'), 'demo-password');
  await user.click(screen.getByRole('button', { name: 'Log in to Sweety' }));

  expect(await screen.findByRole('heading', { name: 'Daily Blood Glucose Log' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Readings' })).toHaveAttribute('aria-current', 'page');
  await user.click(screen.getByRole('button', { name: 'Log out' }));
  expect(await screen.findByRole('heading', { name: /track your glucose/i })).toBeVisible();
});

it('switches to login in the same dialog after registration', async () => {
  const fetchMock = vi.fn(async () => ({
    ok: true,
    json: async () => ({ data: {} }),
  }));
  vi.stubGlobal('fetch', fetchMock);
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getAllByRole('link', { name: 'Sign up' })[0]);
  const dialog = await screen.findByRole('dialog', { name: 'Create your account' });
  await user.type(screen.getByLabelText('Full name'), 'Asha Verma');
  await user.type(screen.getByLabelText('Email address'), 'asha@example.com');
  await user.type(screen.getByLabelText('Password'), 'demo-password');
  await user.click(screen.getByRole('button', { name: 'Create free account' }));

  expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/auth/register'), expect.anything());
  expect(await screen.findByRole('dialog', { name: 'Log in to Sweety' })).toBe(dialog);
  expect(screen.getByRole('status')).toHaveTextContent('Account created successfully. Please log in.');
});

it('updates the report preview when a visitor selects a different date range', async () => {
  const user = userEvent.setup();
  render(<App />);

  expect(screen.getByRole('heading', { name: 'Daily snapshot' })).toBeVisible();
  await user.click(screen.getByRole('radio', { name: /previous month/i }));

  expect(screen.getByRole('heading', { name: 'Previous month snapshot' })).toBeVisible();
  expect(screen.getByText('1–30 Sep 2026')).toBeVisible();
});
