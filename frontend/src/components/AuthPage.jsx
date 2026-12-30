import { useLayoutEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User, X } from 'lucide-react';
import { authApi } from '../services/api';
import SweetyMark from './SweetyMark';

export default function AuthPage({ mode, onModeChange, onClose, onAuthenticated }) {
  const dialogRef = useRef(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    dialog.querySelector('input')?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  function switchMode(nextMode) {
    onModeChange(nextMode);
    setError('');
    setNotice('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await authApi.register({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (!dialogRef.current?.open) return;
        onModeChange('login');
        setPassword('');
        setNotice('Account created successfully. Please log in.');
      } else {
        const data = await authApi.login({
          email: email.trim(),
          password,
        });
        if (!dialogRef.current?.open) return;
        onAuthenticated(data.user, data.token);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog"
      aria-labelledby="auth-heading"
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="auth-card">
        <button type="button" className="auth-close" onClick={onClose} aria-label="Close dialog">
          <X size={20} aria-hidden="true" />
        </button>
        <div className="auth-brand">
          <SweetyMark />
          <div>
            <h2 id="auth-heading">{mode === 'login' ? 'Log in to Sweety' : 'Create your account'}</h2>
          </div>
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Authentication">
          <button
            type="button"
            role="tab"
            disabled={submitting}
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => switchMode('login')}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            disabled={submitting}
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => switchMode('register')}
          >
            Sign up
          </button>
        </div>

        {notice && (
          <div className="alert alert-success" role="status">
            {notice}
          </div>
        )}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-form" noValidate>
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Full name</label>
              <div className="input-wrap">
                <User size={16} className="input-icon" aria-hidden="true" />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Asha Verma"
                  autoComplete="name"
                />
              </div>
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <div className="input-wrap">
              <Mail size={16} className="input-icon" aria-hidden="true" />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <div className="input-wrap">
              <Lock size={16} className="input-icon" aria-hidden="true" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                className="icon-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log in to Sweety'
                : 'Create free account'}
          </button>
        </form>
      </div>
    </dialog>
  );
}
